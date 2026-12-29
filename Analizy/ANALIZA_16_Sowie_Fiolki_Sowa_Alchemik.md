# Analiza 16 — nowa gra „Sowie Fiolki” i event „Sowa Alchemik”

Data: 2026-12-29. Prośba właściciela: `UWAGI_WLASCICIELA.md`, wiersze K18–K20. **To jest tylko plan. Żaden plik gier
nie został zmieniony.** Nazwy plików i funkcji sprawdzone w kodzie (commit `09c1cca`). Zasady gry pochodzą z załączonej
dokumentacji „Water Sort Puzzle”.

## 1. W skrócie

- **Gra:** „Sowie Fiolki”. Gracz przelewa kolorowe esencje między fiolkami, aż w każdej fiolce zostanie jeden kolor.
  Bez czasu, punktów i przegranej. Każda plansza da się ułożyć.
- **Opcje:** 5 gotowych poziomów i „Własna mieszanka”, w której gracz sam wybiera **liczbę kolorów (3–12)**, **liczbę
  fiolek** (1, 2 albo 3 puste) i pojemność fiolki (3, 4 albo 5 porcji).
- **Event:** w oknie Dziupli pojawia się Sowa Alchemik. Kichnęła i zmarnowała wszystkie esencje. Gracz zbiera
  **5 składników na Sowiej Farmie**, a na koniec sortuje pomieszane fiolki.
- **Nagroda:** gra „Sowie Fiolki” na stałe, jako ósma karta w Dziupli. Proponuję dołożyć też strój „Sowa Alchemik”.
- **Rules:** **trzeba je zmienić — jedno słowo w jednej linijce.** Cała treść do wklejenia:
  [`FIRESTORE_RULES_DO_WKLEJENIA.txt`](FIRESTORE_RULES_DO_WKLEJENIA.txt). Można ją opublikować już teraz (rozdz. 8.1).
- **Bezpieczeństwo:** gracz jest w trakcie śledztwa Sowy Noir. Naraz działa jeden event, więc Sowa Alchemik czeka, aż
  właściciel włączy ją w panelu.

Trzy najważniejsze wnioski ze sprawdzania:

1. **Zamówienia z tablicy nie nadają się na składnik.** Symulator Farmy zwykle potrzebował na 2 zamówienia od 4 do
   48 dni (zależnie od pory roku), a zdarzało się ponad 70. Event mógłby utknąć na tygodnie. W planie zostały tylko
   składniki, które da się zebrać o każdej porze roku (rozdz. 4).
2. **Same kolory nie wystarczą.** Dla osoby, która nie rozróżnia czerwieni i zieleni, dwa z dwunastu kolorów wyglądają
   identycznie. Każdy kolor musi mieć też swój **wzorek**, włączony od początku (rozdz. 5.6).
3. **Z jedną pustą fiolką większość losowych plansz jest nie do ułożenia** (przy 7 kolorach 93 na 100). Gra musi sama
   sprawdzić planszę, zanim ją pokaże. To działa szybko: 4093 sprawdzone plansze, żadna nie zawiodła (rozdz. 5.4).

## 2. Co zobaczy gracz

1. **Dziupla.** Za oknem unosi się kolorowy dymek, a na parapecie siedzi Sowa Alchemik: gogle na czole, peleryna
   w gwiazdki i plamy na brzuszku. Na tablicy korkowej wisi karta „Przepis: Eliksir Dobrego Hu-hu”.
2. **Zlecenie.** Stuknięcie otwiera **Księgę receptur**: stara, poplamiona książka z pięcioma pustymi fiolkami. Gracz
   stuka „Pomogę!”. Od tej chwili liczą się składniki.
3. **Zbieranie na Farmie.** Gracz gra normalnie. Z każdej zebranej rzeczy Alchemik łapie „kropelkę koloru”. **Plony
   zostają u gracza** — niczego nie trzeba oddawać.
4. **Postęp.** W Księdze fiolki napełniają się po trochu. Na Farmie pojawia się napis, gdy esencja jest w połowie
   i gdy jest gotowa. W Sowiogrodzie stoi mały kociołek: stuknięcie pokazuje, czego jeszcze brakuje.
5. **Finał.** Przy 5 z 5 Alchemik woła do Dziupli, wlewa esencje, znowu kicha — i wszystko się miesza. Gracz sortuje dwie
   krótkie plansze. Pierwsza uczy zasad, druga ma pięć zebranych kolorów.
6. **Nagroda.** Eliksir gotowy. Alchemik oddaje stojak z fiolkami: na tablicy pojawia się **nowa karta gry „Sowie
   Fiolki”**, a w Szafie strój. Przyciski: „Zagraj teraz” i „Załóż strój”.
7. **Po evencie.** Gra zostaje na zawsze, także po wyłączeniu i powtórzeniu eventu.

## 3. Fabuła (propozycja tekstów)

> „A-psik! … Och. Dzień dobry.”
>
> „Warzyłam Eliksir Dobrego Hu-hu. Kichnęłam. Teraz mam pięć pustych fiolek i jedną bardzo kolorową ścianę.”
>
> „Poprosiłam kózkę o nowe fiolki. Przyniosła FIOŁKI. A potem je zjadła.”
>
> „Na Farmie rośnie wszystko, czego mi trzeba. Zbieraj jak zwykle, a ja z każdej rzeczy złapię jedną kropelkę koloru.”
>
> [ Pomogę! ] [ Może później ]

- **Przy 5 z 5:** „Pięć esencji! Teraz trzeba tylko uważać, żeby nikt nie… nie… a-PSIK!”
- **Po finale:** „Każdy kolor na swoim miejscu. Masz do tego skrzydło. Weź ten stojak, mnie i tak zaraz znowu zakręci
  w dziobie.”
- **Przy powtórce (edycja 2 i dalsze):** „Pamiętasz mnie? Kichnęłam.”

Żart „fiolki / fiołki” wraca najwyżej raz, w opisie nowej gry. Na Farmie jest roślina Fiołek, więc gracz go zrozumie.

## 4. Pięć składników

### 4.1 Lista

Wszystko liczy się **od przyjęcia zlecenia**, a nie od początku Farmy. Zapasy w skrzyni nie dają gotowego wyniku.

| Esencja     | Nazwa w Księdze    | Co zrobić na Farmie                      | Skąd licznik                                  |
| ----------- | ------------------ | ---------------------------------------- | --------------------------------------------- |
| zielona     | Chrupiąca zieleń   | zbierz **12** warzyw lub owoców          | **nowy** licznik w `harvest()`                |
| różowa      | Kwiatowy rumieniec | zbierz **5** kwiatów (ogród albo donice) | **nowy** licznik w `harvest()`                |
| bursztynowa | Leśny bursztyn     | znajdź **8** skarbów w Lesie za farmą    | jest: `las.stats.foraged`                     |
| granatowa   | Księżycowy pył     | prześpij **3** noce                      | jest: `stats.sleeps` (używa go też Sowa Noir) |
| złota       | Brzęk Dziupaków    | sprzedaj **15** rzeczy                   | jest: `stats.soldTotal`                       |

Dlaczego tak ogólnie („dowolne warzywa”, a nie „3 dynie”)? Rośliny na polu są sezonowe, a pora roku trwa 28 dni.
Składnik „dynia” byłby wiosną nie do zdobycia. Warzywa, kwiaty i skarby lasu są w **każdej** z czterech pór roku, także
wśród roślin dostępnych od pierwszego dnia (zimą np. roszponka, przebiśnieg, dzika róża). Lista nie wymaga Kopalni,
Kuchni ani Zagrody, bo początkujący gracz może ich nie mieć.

### 4.2 Ile to potrwa

Policzył to symulator Farmy (`SowiaFarma/sim/bot.js`): 8 farm, start eventu w 18 różnych dniach roku. Liczby to dni
**w grze** (od snu do snu), do zebrania wszystkich pięciu składników:

| Szybko (10% przypadków) | Zwykle (połowa) | Wolno (90% przypadków) | Najgorzej |
| ----------------------- | --------------- | ---------------------- | --------- |
| 3 dni                   | 4 dni           | 8 dni                  | 15 dni    |

Najgorszy przypadek to **świeża farma w pierwszym dniu**: na pierwsze plony i kwiaty trzeba po prostu poczekać. Gracz
z rozwiniętą farmą skończy zwykle w 3–8 dni gry. Jeżeli to za mało albo za dużo, zmienia się liczby w jednym pliku eventu.

Symulator to nie człowiek: gra równo i rozsądnie. Ile to minut prawdziwej gry, sprawdzimy dopiero na gotowym evencie.

### 4.3 Co odpadło

| Pomysł                           | Dlaczego nie                                                                                         |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Zamówienia z tablicy             | W symulacji 2 zamówienia trwały zwykle od 4 do 48 dni, czasem ponad 70, bo proszą o konkretne rzeczy |
| Konkretne rośliny                | Sezonowe — przez większą część roku niedostępne                                                      |
| Podlewanie                       | Kto ma zraszacze albo kózki-pomocnice, prawie nie podlewa                                            |
| Ruda, dania, składniki z Zagrody | Wymagają Kopalni, Kuchni albo Zagrody                                                                |
| **Oddawanie** rzeczy z plecaka   | Farma i event zapisują się w dwóch miejscach; po przerwaniu zapisu rzecz mogłaby zniknąć bez postępu |

Ostatni punkt to najważniejsza decyzja w tym evencie (D3). „Kropelki” są bezpieczniejsze: gracz nic nie traci, nawet
gdy właściciel wyłączy event w połowie. Dodatkowo bogaty gracz nie skończy eventu w minutę tym, co ma w skrzyni.

### 4.4 Finał

Dwie stałe plansze, sprawdzone programem. Nie są losowane, więc zachowują się zawsze tak samo.

1. **Próba** (3 kolory, 5 fiolek): przykład z załączonej dokumentacji `ABCA | BCAB | CABC | — | —`. Ręka pokazuje
   pierwsze dwa ruchy.
2. **Eliksir** (5 kolorów, 7 fiolek): `EDBC | CBAD | BECA | DADE | CBEA | — | —` (od dna do góry; A–E to pięć zebranych
   esencji). Najkrótsze rozwiązanie ma 16 ruchów. Program grający „na wyczucie” ułożył ją 200 razy na 200, więc gracz
   nie powinien utknąć.

Jest cofanie bez limitu i przycisk „Pomóż mi”. Kto wyjdzie w trakcie, zaczyna finał od nowa, ale składniki zostają.

## 5. Gra „Sowie Fiolki”

### 5.1 Zasady

- Fiolka mieści tyle samo porcji co inne (zwykle 4). Każdy kolor ma dokładnie tyle porcji, ile mieści jedna fiolka.
- Stuknij fiolkę, żeby ją podnieść, i stuknij drugą, żeby przelać. Ponowne stuknięcie odkłada fiolkę.
- Przelać można do **pustej** fiolki albo na **ten sam kolor**, jeśli jest miejsce. Przelewa się od razu cała grupa
  jednakowych porcji z góry, ile się zmieści.
- Wygrana: każda fiolka jest pusta albo pełna jednego koloru. Pełna fiolka dostaje korek i cicho dzwoni.
- Ruch niedozwolony: fiolka lekko się trzęsie i **zostaje podniesiona**. Nie ma kary.

### 5.2 Poziomy

| Poziom         | Kolory | Fiolki       | Pojemność | Najkrótsze rozwiązanie (zwykle) | Program „na wyczucie” wygrywa |
| -------------- | ------ | ------------ | --------- | ------------------------------- | ----------------------------- |
| Kropelka       | 3      | 5 (2 puste)  | 3         | 6 ruchów                        | 100%                          |
| Syropek        | 4      | 6 (2 puste)  | 4         | 11 ruchów                       | 98–100%                       |
| Mikstura       | 6      | 8 (2 puste)  | 4         | 18 ruchów                       | 71–77%                        |
| Eliksir        | 8      | 10 (2 puste) | 4         | 24 ruchy                        | 29–37%                        |
| Wielkie Dzieło | 10     | 12 (2 puste) | 4         | 31 ruchów                       | ok. 11%                       |

Ostatnia kolumna mówi, jak łatwo się zaplątać, gdy gra się bez planowania. To porównanie poziomów, a nie szansa gracza:
człowiek myśli, cofa ruchy i może wziąć podpowiedź. **Wszystkie poziomy są otwarte od początku.**

### 5.3 „Własna mieszanka” — opcje kolorów i fiolek

Trzy przełączniki z dużymi przyciskami „−” i „+”:

| Opcja            | Zakres                   | Domyślnie | Ograniczenie                                                         |
| ---------------- | ------------------------ | --------- | -------------------------------------------------------------------- |
| Kolory           | 3–12                     | 4         | przy pojemności 5: najwyżej 10                                       |
| Fiolki           | kolory + 1, + 2 albo + 3 | + 2       | razem najwyżej 14; „+ 1” tylko do 7 kolorów (do 6 przy pojemności 5) |
| Pojemność fiolki | 3, 4 albo 5 porcji       | 4         | —                                                                    |

Pod przełącznikami jest podgląd stojaka i podpis: „8 fiolek: 6 pełnych i 2 puste. Trudność: średnia”. Trudność bierze się
z tabeli pomiarów, więc podpis mówi prawdę. **Więcej pustych fiolek = łatwiej**, co widać w liczbach (pojemność 4,
program „na wyczucie”):

| Kolory | 1 pusta | 2 puste | 3 puste        |
| ------ | ------- | ------- | -------------- |
| 4      | 29%     | 98%     | 100%           |
| 6      | 13%     | 71%     | 100%           |
| 8      | nie ma  | 29%     | 97%            |
| 10     | nie ma  | 11%     | 78%            |
| 12     | nie ma  | 3%      | za dużo fiolek |

Gdy wybór wyjdzie poza zakres, gra sama poprawia sąsiednią opcję i mówi dlaczego, zamiast blokować przycisk bez słowa.
Ostatnie ustawienie jest zapamiętane.

### 5.4 Losowanie plansz

1. Wymieszaj porcje (`createRng` z `shared/engine/rng.js`) i rozlej do fiolek. Jedna, dwie albo trzy zostają puste.
2. Odrzuć planszę, na której jakaś fiolka jest już ułożona.
3. **Rozwiąż planszę programem.** Nie da się? Losuj następną.
4. Po 400 nieudanych próbach weź gotową planszę z zapasu (po jednej na zestaw opcji).

Sprawdziłem 69 zestawów opcji i 4093 plansze:

| Co                                                 | Wynik                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| Zestaw bez dobrej planszy w 400 próbach            | 0                                                                         |
| 2 albo 3 puste fiolki                              | prawie zawsze dobra jest pierwsza plansza                                 |
| 1 pusta fiolka, 7 kolorów, pojemność 4             | średnio 15 prób, najwięcej 55                                             |
| 1 pusta fiolka, 7 kolorów, pojemność 5             | do 256 prób — za blisko limitu, dlatego tego zestawu **nie ma** w opcjach |
| Najdłuższe losowanie w dozwolonych opcjach         | 42 ms na komputerze                                                       |
| Zgodność z pełnym przeszukaniem (602 małe plansze) | 602 z 602                                                                 |

Telefon jest wolniejszy, więc następna plansza powinna się losować zawczasu, gdy gracz układa bieżącą. Czas na Redmi
Note 10 Pro sprawdzimy przy wdrożeniu.

### 5.5 Pomoc

- **Cofnij** — bez limitu, dokładnie do poprzedniego stanu. **Od początku** — ta sama plansza. **Nowa plansza** — z pytaniem
  tylko wtedy, gdy gracz zrobił już jakiś ruch.
- **Podpowiedź** — podświetla, skąd i dokąd przelać. Program szuka rozwiązania z bieżącego ustawienia; zwykle trwa to
  mniej niż 1 ms, najwyżej ok. 80 ms na komputerze. Znalezioną drogę trzeba **zapamiętać** i iść nią dalej, póki gracz jej
  się trzyma. Inaczej dwie kolejne podpowiedzi mogłyby kazać przelewać tam i z powrotem.
- **Nie ma ruchu** i **nie da się już ułożyć** to dwie różne sytuacje. W pierwszej gra mówi „Nie ma już ruchu. Cofnij?”.
  W drugiej ruchy jeszcze są, ale prowadzą donikąd. Gra odzywa się dopiero po stuknięciu „Podpowiedź”: „Stąd się nie uda.
  Cofnij 3 ruchy?” — liczba jest policzona, a nie zgadnięta. Sama z siebie nie przeszkadza.

Podpowiedzi są bez limitu i bez kary. To gra na odpoczynek.

### 5.6 Kolory i wzorki

Propozycja dwunastu kolorów i wzorków:

| Kolor        | Wzorek   | Kod       | Kolor     | Wzorek     | Kod       |
| ------------ | -------- | --------- | --------- | ---------- | --------- |
| cytrynowy    | gwiazdka | `#ffd23f` | różowy    | kwiatek    | `#ff9fc4` |
| malinowy     | serce    | `#e8465a` | miętowy   | fala       | `#8fe8cf` |
| błękitny     | kropla   | `#4d9de0` | granatowy | piórko     | `#2b3a7a` |
| zielony      | liść     | `#2fa84f` | brązowy   | żołądź     | `#8a5a3b` |
| fioletowy    | księżyc  | `#8a4fd0` | kremowy   | chmurka    | `#fff3da` |
| pomarańczowy | słońce   | `#ff8a2b` | szary     | oczko sowy | `#8d8a99` |

Różnice między kolorami policzone wzorem CIEDE2000 (0 — identyczne; poniżej ok. 10 łatwo się pomylić):

| Wzrok                                               | Najbardziej podobna para | Różnica |
| --------------------------------------------------- | ------------------------ | ------- |
| Typowy                                              | fioletowy i granatowy    | 21      |
| Bez rozróżniania czerwieni i zieleni (deuteranopia) | malinowy i zielony       | **0**   |
| Protanopia                                          | zielony i pomarańczowy   | 5       |
| Tritanopia                                          | błękitny i zielony       | 10      |

Dlatego wzorki są **włączone domyślnie**, delikatne, w ciemniejszym odcieniu tego samego koloru. Można je wyłączyć
w ustawieniach. Poziomy z małą liczbą kolorów dostają najpierw kolory najbardziej różne od siebie.

### 5.7 Ekran

Najmniejszy z naszych telefonów testowych to 320 × 568, a gracz używa Redmi Note 10 Pro (393 × 873).

| Zestaw                 | 320 × 568                  | 360 × 800           | 393 × 873           |
| ---------------------- | -------------------------- | ------------------- | ------------------- |
| 6 fiolek (4 kolory)    | 2 rzędy po 3, fiolka 48 px | 2 rzędy, 64 px      | 2 rzędy, 64 px      |
| 10 fiolek (8 kolorów)  | 2 rzędy po 5, 48 px        | 2 rzędy, 61 px      | 2 rzędy, 64 px      |
| 12 fiolek (10 kolorów) | 2 rzędy po 6, 43 px        | 3 rzędy po 4, 52 px | 3 rzędy po 4, 59 px |
| 14 fiolek (12 kolorów) | 2 rzędy po 7, 35 px        | 3 rzędy po 5, 52 px | 3 rzędy po 5, 59 px |

Na telefonie gracza wszystko jest wygodne. Najciaśniej jest przy 14 fiolkach na ekranie 320 px: pole dotyku ma 43 px
szerokości, ale ok. 170 px wysokości. To obliczenia, więc każdy z tych układów dostanie zdjęcie ekranu w testach.
W poziomie (844 × 390) nawet 14 fiolek mieści się w jednym rzędzie, a przyciski są z boku.

Fiolki proponuję zrobić jako zwykłe przyciski z rysunkiem SVG, a nie na płótnie jak w Trójkach. Jest ich najwyżej 14,
więc telefon nie rysuje niczego, gdy nic się nie rusza (oszczędza baterię), obraz jest ostry, a czytnik ekranu może
powiedzieć „Fiolka 3: od góry 2 razy malinowy, 1 raz zielony”. Klawiatura: strzałki i Enter, `Z` — cofnij, `R` — od
początku, `P` — podpowiedź.

### 5.8 Ekrany, animacje, dźwięki

- **Pracownia** (start): „Graj dalej”, 5 poziomów, „Własna mieszanka”, „Jak grać?”. Na półce Sówka w goglach.
- **Plansza:** u góry nazwa poziomu i pauza, na środku stojak, na dole „Cofnij”, „Podpowiedź”, „Od początku”.
- **Wygrana:** korki wskakują po kolei, bąbelki, Sówka wypija eliksir i przez chwilę zmienia kolor. Przyciski:
  „Następna”, „Trudniejsza”, „Pracownia”.
- **Przelanie:** fiolka podlatuje, przechyla się, leci strumyk; razem ok. 0,45 s. Kolejne stuknięcie **nie czeka** na
  koniec animacji. Przy wyłączonych „Efektach” poziom od razu się zmienia.
- **Dźwięki:** potrzebne 2 nowe (chlupot przelewania, korek), robione skryptem `scripts/make-audio.mjs` jak pozostałe.
  Reszta z tego, co jest (`klik`, `polaczenie`, `rekord`, `hu-hu`). Muzyka: spokojna, z obecnych.
- **Pauza i ustawienia:** wspólne menu pauzy, dodatkowo „Wzorki na kolorach”.

### 5.9 Co bierzemy z załączonej dokumentacji, a co zmieniamy

| Z dokumentacji                                   | U nas                                                    |
| ------------------------------------------------ | -------------------------------------------------------- |
| Reguły ruchu i wygranej, przelewanie całej grupy | bez zmian; tabela przykładowych ruchów wejdzie do testów |
| Każda plansza rozwiązywalna, cofanie bez limitu  | bez zmian                                                |
| Bez punktów, czasu, limitu ruchów i rankingów    | bez zmian                                                |
| Symbole na kolorach do wyboru                    | **włączone od początku** (rozdz. 5.6)                    |
| Pojemność 5–6 w trybie rozszerzonym              | 3–5; przy 6 porcje na małym telefonie mają 26 px         |
| Poziomy 2–12 kolorów                             | 3–12; dwa kolory to plansza na kilka ruchów, bez zagadki |
| Podpowiedź na żądanie                            | jest, a do tego „Cofnij N ruchów” przy ślepym zaułku     |

Kod piszemy od nowa w stylu Sowich Gier. Z tamtego projektu bierzemy tylko zasady.

## 6. Gra jako nagroda

To nowość: dotąd nagrodą eventu był tylko strój.

- **Zapis:** `profil.eventy.nagrody["gra:fiolki"] = czas`, obok `"skorka:noir"`. To miejsce nie należy do żadnej edycji,
  więc powtórzenie ani wyłączenie eventu nic nie zabiera.
- **Rejestr gier:** wpis `fiolki` w `GAME_REGISTRY` dostaje pole `nagroda: "gra:fiolki"` i `demo: false`. Jedna wspólna
  funkcja „czy gra jest odblokowana” odpowiada za wszystkie miejsca z listy niżej.
- **Przed zdobyciem gry nie ma nigdzie** — ani karty z kłódką, ani „wkrótce”. Mówi o niej tylko Księga receptur:
  „Nagroda: nowa gra!”.

| Miejsce                                     | Co by się stało bez poprawki                                                                   |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Karty w Dziupli, starym menu i demo         | karta gry, której gracz nie zdobył (`renderGameCards` ma już filtr `include`)                  |
| Rekordy w zakładce „Sowa”                   | „Sowie Fiolki — Jeszcze bez rekordu” (`recordsCard` bierze cały rejestr)                       |
| „Jak grać”                                  | instrukcja do niewidocznej gry (`GUIDE_ORDER`)                                                 |
| **Zadania dnia**                            | zadanie nie do zrobienia (`createDaily` losuje z całej listy) — **najważniejsze**              |
| Osiągnięcia Akademii                        | nazwy zdradzają niespodziankę                                                                  |
| Osiągnięcie „Zagraj w każdą z siedmiu gier” | zostaje siedem; ósma gra **nie** wchodzi do tego celu ani do podobnego celu w Galerii          |
| Wejście pod adres `SowieFiolki/`            | gra bez zdobycia; ma być krótka strona „Ta pracownia czeka na Alchemika” z powrotem do Dziupli |

Karta pojawia się od razu po finale, bez przeładowania Dziupli.

**Akademia po odblokowaniu:** 2 zadania dnia („Ułóż 2 plansze”, „Ułóż planszę z co najmniej 6 kolorami”) i 4 osiągnięcia
(pierwsza plansza, 25 plansz, Wielkie Dzieło, 5 różnych własnych mieszanek). **Rekordy:** ułożone plansze razem i najwyższy
ułożony poziom. Liczby ruchów nie pokazujemy, żeby gra nie zamieniła się w wyścig.

**Strój „Sowa Alchemik”** (decyzja D2): gogle, peleryna w gwiazdki i kolorowe plamki. Kolejne eventy miały dawać stroje,
więc warto trzymać się tego zwyczaju. Bez niego gra nadal jest pełną nagrodą.

## 7. Silnik eventów: co trzeba uogólnić

Silnik powstał z myślą o następnych eventach, ale kilka rzeczy ma dziś wpisane na sztywno pod śledztwo.

| Dziś                                                                      | Po zmianie                                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Jedna nagroda: `nagroda: "skorka:noir"`                                   | lista `nagrody: ["gra:fiolki", "skorka:alchemik"]`; Noir ma listę z jednym strojem             |
| Jedna wskazówka na grę (`find` w `silnik/gra.js`)                         | kilka zadań w jednej grze naraz — tu wszystkie pięć jest na Farmie                             |
| Licznik kończy się lupą do podniesienia                                   | dodatkowy rodzaj zadania `zbior`: zapisuje się sam po osiągnięciu celu, z postępem „7 z 12”    |
| Farma podaje jedną liczbę: `licznik(state.stats.sleeps)`                  | Farma podaje zestaw: `{ noce, plony, kwiaty, las, sprzedaz }`, event wybiera, czego potrzebuje |
| Słowa „Śledztwo”, „wskazówki”, „Wskaż winnego” w `dziupla.js`, `panel.js` | teksty w `fabula.js` każdego eventu                                                            |
| Finał = wybór podejrzanego                                                | finał podany przez event: `podejrzani` (Noir) albo `fiolki` (Alchemik)                         |
| Nagroda = „Załóż teraz”                                                   | dla gry „Zagraj teraz”, dla stroju „Załóż”                                                     |

**Śledztwo Sowy Noir musi wyglądać i działać dokładnie tak samo.** Zapis gracza się nie zmienia: te same nazwy pól, te
same identyfikatory. Obecne testy Noir przechodzą bez poprawiania, a do tego dochodzi porównanie zdjęć ekranu sprzed
i po zmianie.

## 8. Technika

### 8.1 Rules — zmiana potrzebna

Reguły mają listę gier, które mogą zapisywać postęp. Nowa gra musi się na niej znaleźć:

```
allow create, update, delete: if gra in ["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "fiolki"];
```

**Do wklejenia jest cały plik** [`FIRESTORE_RULES_DO_WKLEJENIA.txt`](FIRESTORE_RULES_DO_WKLEJENIA.txt), nie ta linijka.
Sprawdzone na emulatorze Firestore, na obu wersjach reguł:

| Próba                                 | Obecne reguły                  | Nowe reguły |
| ------------------------------------- | ------------------------------ | ----------- |
| Zapis gry `fiolki`                    | odrzucony                      | działa      |
| Profil i gra `fiolki` w jednej paczce | **odrzucona cała, z profilem** | działa      |
| Postęp eventu i nagrody w profilu     | działa                         | działa      |
| Nieznana gra (`tetris`)               | odrzucona                      | odrzucona   |
| Wszystkie obecne testy reguł (11)     | przechodzą                     | przechodzą  |

Drugi wiersz ustala kolejność: gdyby gra trafiła na produkcję przed regułami, przestałby się zapisywać **cały profil
gracza**. Dlatego:

1. właściciel publikuje reguły i o tym mówi (można od razu — dopisanie gry niczego nie zmienia w działaniu obecnych),
2. dopiero potem na `main` trafia `firestore.rules`, nowa suma kontrolna w `tests/unit/firestore-rules.test.mjs` i lista
   `GAME_IDS` w `shared/sowie-cloud.js` — razem, w jednym commicie.

Sam event nie potrzebuje zmiany reguł.

### 8.2 Pliki gry

Nowy folder `SowieFiolki/`, układ jak w `SowieTrojki/`:

| Plik                                 | Co robi                                                              |
| ------------------------------------ | -------------------------------------------------------------------- |
| `config.js`                          | poziomy, zakresy opcji, kolory i wzorki, tabela trudności            |
| `board.js`                           | czyste zasady: ruch, wygrana, cofanie                                |
| `solver.js`                          | rozwiązywanie, podpowiedź, „cofnij N ruchów”                         |
| `generator.js`                       | losowanie i sprawdzanie plansz, plansze zapasowe                     |
| `state.js`                           | zapis, wczytanie, łączenie dwóch telefonów, podsumowanie do Rekordów |
| `render.js`                          | fiolki SVG, układ rzędów, animacje                                   |
| `tutorial.js`                        | ręka i pierwsza plansza                                              |
| `main.js`, `index.html`, `style.css` | strona gry, menu, klawiatura, pauza                                  |
| `docs/`                              | `README.md` (instrukcja) i `Documentation.md` (opis 1:1)             |

`board.js`, `solver.js` i `render.js` wczytuje też finał eventu w Dziupli, więc zasady są w jednym miejscu.

**Rozwiązywanie:** przeszukiwanie w głąb z pamięcią odwiedzonych ustawień. Kolejność fiolek nie ma znaczenia, więc
ustawienia różniące się tylko kolejnością to jedno i to samo. Pomijamy ruchy bez sensu (jednokolorowa fiolka do pustej,
druga z dwóch pustych). Limit 60 000 ustawień; w pomiarach najwięcej było 6412.

### 8.3 Zapis gry

Dokument `sowiegry_gry/fiolki`, pole `state`, tak samo jak Sowie Trójki:

```
{ version: 1, savedAt, poziom, wlasna: { kolory, puste, pojemnosc },
  plansza: { start: ["ABCA", …], ruchy: [[0, 3], …] } | null,
  ulozone: { razem, poziomy: { kropelka: 4, … }, mieszanki: ["6-2-4", …] }, tutorial }
```

- Zapisujemy **początek planszy i listę ruchów**, nie samo ustawienie. Dzięki temu „Cofnij” i „Od początku” działają też
  po powrocie do gry.
- Zapis po wygranej, przy nowej planszy i przy wyjściu do tła, a w trakcie gry najwyżej raz na minutę. Darmowy plan
  Firebase wystarczy.
- Dwa telefony: liczby ułożonych plansz — większa z dwóch; bieżąca plansza — z nowszego zapisu. Bez pytań do gracza.

### 8.4 Zapis eventu

Ten sam kształt co u Noir, więc silnik czyta go bez przeróbek:

```
profil.eventy.postep.alchemik.e1 = { start, wskazowki: { zielona: czas, … },
                                     liczniki: { zielona: { baza, zrobione }, … }, final }
profil.eventy.nagrody = { "skorka:noir": czas, "gra:fiolki": czas, "skorka:alchemik": czas }
```

Farma dostaje 2 nowe liczniki w `stats` (zebrane warzywa i owoce, zebrane kwiaty). Dokładamy je w jednym miejscu:
`harvest()` w `SowiaFarma/sim/actions.js` to jedyna funkcja, która liczy zbiory. Stary zapis farmy bez tych pól zaczyna
od zera i nic nie traci.

### 8.5 Pozostałe pliki

`SowieEventy/alchemik/` (`event.js`, `fabula.js`, `grafiki.js`), `rejestr.js`, `sceny.js`; `sowie-platform.js`,
`sowie-cloud.js` (`GAME_IDS`); `shared/menu/` (`games.js`, `owl-tab.js`, `guides.js`); `shared/meta/` (`academy.js`,
`guides-data.js`, `wypluffki.js` — strój); `shared/world/species.js` i `shared/ui/swatch.js` — wygląd stroju;
`SowiaFarma/data/town.js` — kociołek; `sw.js` (nowe pliki i numer wersji); `eslint.config.js`, `package.json`; dokumentacja
wszystkich zmienionych części.

**Kociołek w Sowiogrodzie** staje na tym samym wolnym kafelku co lupa Sowy Noir (kolumna 5, rząd 7). To miejsce jest już
sprawdzone, a oba eventy nigdy nie działają naraz.

### 8.6 Panel admina

Karta „Sowie Eventy” (od K19 zwijana) sama pokaże drugi event. Zmieniają się tylko teksty: „Gracz ma 3 z 5 składników”,
„Gra już zdobyta”. „Powtórz” działa jak u Noir. Osobnego przycisku „odblokuj grę” nie proponuję.

## 9. Przypadki szczególne

| Sytuacja                                          | Zachowanie                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Właściciel włącza Alchemika, gdy trwa Noir        | Noir się wyłącza, jego wskazówki zostają; po ponownym włączeniu gracz wraca w to samo miejsce |
| Event wyłączony w połowie zbierania               | składniki zostają, plony i tak ma gracz                                                       |
| Powtórzenie eventu                                | nowa edycja od zera; gra i strój zostają, za finał 15 piórek                                  |
| „Zacznij od nowa” na Farmie w trakcie eventu      | licznik się nie cofa (działa już dziś: `przelicz` w `silnik/stan.js`)                         |
| Gracz odkłada finał                               | składniki zostają, Alchemik czeka                                                             |
| Zbiór robi kózka-pomocnica                        | liczy się, bo używa tej samej funkcji                                                         |
| Brak sieci                                        | gra działa; zapis czeka w poczekalni i wysyła się później                                     |
| Stara karta przeglądarki z poprzednią wersją      | nie zna Alchemika, więc go nie pokazuje; po odświeżeniu wszystko jest                         |
| Uszkodzona zapisana plansza                       | gra losuje nową; liczba ułożonych plansz zostaje                                              |
| Przywrócenie starej kopii zapasowej sprzed eventu | gra znów jest ukryta (tak samo jak strój Noir); wystarczy powtórzyć event                     |
| Gracz stuka szybciej niż animacja                 | ruchy wykonują się po kolei, żaden nie ginie                                                  |

## 10. Grafiki do narysowania

Rysunki SVG z konturem `#3b2f4a`, bez emoji. Atlas uzupełniamy na końcu, w osobnym commicie.

- **Event:** Sowa Alchemik (zwykła, zadowolona, kichająca), dymek za oknem, karta na tablicy, Księga receptur, 5 fiolek
  esencji w stanach od pustej do pełnej, kociołek w Sowiogrodzie, znaczek na karcie Farmy, plama po kichnięciu.
- **Gra:** ilustracja karty w Dziupli, tło pracowni, stojak, fiolka z korkiem, 12 wzorków, 5 ikon poziomów, Sówka
  z eliksirem, ikony „Cofnij”, „Podpowiedź”, „Od początku”.
- **Strój:** wygląd Sówki, próbka w Szafie.

## 11. Etapy

Każdy etap kończy się pełnym zestawem testów. Do etapu 8 gracz nie widzi żadnej różnicy.

| Etap | Co                                                                                        | Uwagi                                           |
| ---- | ----------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 0    | Ta analiza                                                                                | —                                               |
| 1    | **Właściciel publikuje reguły**                                                           | można od razu; potrzebne dopiero przed etapem 5 |
| 2    | Zasady, rozwiązywanie i losowanie plansz z testami                                        | sam kod bez strony                              |
| 3    | Strona gry: poziomy, opcje, animacje, podpowiedzi, dźwięki, samouczek                     | podgląd tylko pod `SowieFiolki/?cloud=memory`   |
| 4    | Uogólnienie silnika eventów                                                               | Noir bez żadnej widocznej zmiany                |
| 5    | Rejestr gier, `GAME_IDS`, `firestore.rules`, ukrywanie gry do zdobycia, Akademia, Rekordy | dopiero po etapie 1                             |
| 6    | Farma: 2 liczniki, napisy, kociołek                                                       | bez włączonego eventu nic nie widać             |
| 7    | Dziupla: Alchemik, Księga, finał, nagroda, strój                                          | event z `gotowy: false`                         |
| 8    | Cały event od początku do końca, dokumentacja, `gotowy: true`                             | włącza go tylko właściciel                      |
| 9    | Atlas grafik                                                                              | osobny commit                                   |

Etapy 4 i 6 dotykają kodu, z którego gracz właśnie korzysta w śledztwie. **Najspokojniej wypuścić je, gdy gracz skończy
śledztwo Noir.** Etapy 2 i 3 nie mają z nim nic wspólnego.

## 12. Testy

- **Zasady:** tabela przykładowych ruchów i gotowe rozwiązanie z załączonej dokumentacji; żaden ruch nie gubi porcji;
  cofnięcie wszystkich ruchów daje dokładnie początek.
- **Losowanie:** po kilka plansz z każdego dozwolonego zestawu opcji, każda rozwiązana i odtworzona ruch po ruchu.
- **Rozwiązywanie:** zgodność z pełnym przeszukaniem na małych planszach; prawidłowe „nie da się”.
- **Opcje:** żadnym ciągiem stuknięć nie da się wyjść poza zakres.
- **Event:** każdy składnik osobno, wszystkie naraz, powtórka, wyłączenie w połowie, Noir bez zmian.
- **Ukrycie gry:** przed zdobyciem nie ma jej w żadnym miejscu z rozdz. 6; po zdobyciu jest we wszystkich. Osobno: zadania
  dnia przez cały rok nigdy nie losują gry, której gracz nie ma.
- **Ekran:** zdjęcia układów z rozdz. 5.7 na 6 rozmiarach ekranu; wszystko mieści się bez przewijania.
- **Reguły:** test „tylko siedem stałych identyfikatorów” zmienia się na osiem.

Testy w przeglądarce trwają coraz dłużej (`docs/Documentation.md`, „Uwaga o czasie testów”). Większość powyższych to
szybkie testy bez przeglądarki. Po etapie 8 trzeba sprawdzić czas na GitHubie i w razie potrzeby podzielić przebieg.

## 13. Ryzyka

| Ryzyko                                             | Co z tym robimy                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| Gra na produkcji przed opublikowaniem reguł        | etap 5 dopiero po potwierdzeniu właściciela; pilnuje tego test sumy kontrolnej |
| Zmiana silnika psuje trwające śledztwo Noir        | te same nazwy w zapisie, obecne testy bez zmian, najlepiej po zakończeniu Noir |
| Gracz dostaje zadanie dnia do gry, której nie ma   | filtr w `createDaily` i test na cały rok                                       |
| Podpowiedź przycina wolny telefon                  | limit pracy programu, losowanie zawczasu, pomiar na telefonie gracza           |
| Event za krótki albo za długi                      | liczby w jednym pliku; symulator policzy nowe w minutę                         |
| Pomylenie kolorów                                  | wzorki włączone od początku                                                    |
| Finał za trudny dla kogoś, kto nie zna takich gier | dwie stałe, łatwe plansze, cofanie i „Pomóż mi”                                |

## 14. Decyzje dla właściciela

Brak odpowiedzi oznacza zgodę na propozycję.

| Nr  | Pytanie                                         | Propozycja                                                                                               |
| --- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| D1  | Nazwa gry?                                      | **Sowie Fiolki**                                                                                         |
| D2  | Nagroda: sama gra czy gra i strój?              | **Gra i strój „Sowa Alchemik”**                                                                          |
| D3  | Czy gracz oddaje zebrane rzeczy?                | **Nie.** Alchemik łapie „kropelki”, plony zostają u gracza                                               |
| D4  | Ile składników?                                 | **12 warzyw lub owoców, 5 kwiatów, 8 skarbów lasu, 3 noce, 15 sprzedanych rzeczy** (zwykle 4 dni w grze) |
| D5  | Czy gracz wie od początku, że nagrodą jest gra? | **Tak**, ale tylko z Księgi receptur; nigdzie indziej gry nie widać                                      |
| D6  | Zakres opcji?                                   | **3–12 kolorów, 1–3 puste fiolki, pojemność 3–5**                                                        |
| D7  | Gra w wersji demo?                              | **Nie** — to nagroda za event, a Farmy w demo też nie ma                                                 |
| D8  | Kiedy wypuścić zmiany w silniku i na Farmie?    | **Gdy gracz skończy śledztwo Noir**; samą grę można robić wcześniej                                      |

## 15. Pomysły na później

Poza tym planem, żeby pierwsza wersja nie urosła: półka z miksturami zbieranymi za ułożone plansze, plansza dnia, wzory
fiolek i stojaków w Sowim Butiku, wyrównywanie trudności losowanych plansz (jeden poziom daje dziś plansze łatwiejsze
i trudniejsze).

## 16. Jak powstały liczby

Pomiary zrobiły robocze skrypty, których nie ma w repozytorium. Wyniki zależą od losowania, więc mogą się różnić o kilka
punktów. Przy wdrożeniu te same sprawdzenia wejdą do testów.

- **Plansze:** 69 zestawów opcji, po ok. 60 losowań. „Program na wyczucie” robi losowe dozwolone ruchy, woli łączyć kolory
  i nie wraca do ustawień, które już były; gdy nie ma ruchu, przegrywa. Dwie liczby w tabeli poziomów to dwa osobne pomiary.
- **Najkrótsze rozwiązania:** po 40 plansz na poziom (dla 10 kolorów 14), wartość środkowa.
- **Farma:** 8 farm po 170 dni, z Kuchnią i Lasem.
- **Zamówienia:** symulator nie sadzi niczego specjalnie pod zamówienie, więc człowiek poradziłby sobie szybciej. Event
  nie powinien jednak zależeć od tego, o co akurat poprosi tablica.
- **Czasy:** komputer testowy, nie telefon.
