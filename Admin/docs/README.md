# Sowi Bank — panel admina Wypluffków (instrukcja)

Panel służy do zmiany salda **Wypluffków** — udawanej waluty z Sowiego Butiku. Nikt nic nie płaci: gracz „płaci”
hu-hu na kozę, robi zrzut ekranu z kodem i wysyła go Tobie, a Ty doładowujesz konto w tym panelu.

## Jak wejść

1. Otwórz **https://cutelittlegoat.github.io/SowieGry/Admin/** (najlepiej zapisz w zakładkach telefonu).
2. Wpisz hasło **KoziAdmin** (wielkość liter nie ma znaczenia) i stuknij **Wejdź**. Oczko obok pola pokazuje albo
   ukrywa wpisane hasło. Przy złym haśle pojawia się napis „To nie to hasło” z małą kózką.
3. Telefon zapamięta panel. **Wyloguj** (u góry) — panel zapomina hasło na tym telefonie.

Panelu nie ma w menu gier i nie zapisuje się w pamięci aplikacji — zawsze jest pobierany świeży.

**Pierwszy raz:** jeśli zobaczysz „Wczytuję portfel…” i podpowiedź o regułach, najpierw opublikuj reguły Firestore
z pliku `firestore.rules` (główny folder repozytorium) — konsola Firebase → projekt `sowiegry-1e1f9` → Firestore Database → Reguły → wklej
całość → Opublikuj. Potem odśwież panel.

## Pierwsze wejście — założenie portfela

Gdy portfela gracza jeszcze nie ma, panel pokazuje **„Portfel gracza jeszcze nie istnieje”**. Wpisz prezent
powitalny (domyślnie 500 Wypluffków) i notkę („Witamy w Sowim Banku!”), stuknij **Załóż portfel gracza**.

## Gracz przysłał zrzut ekranu („dowód wpłaty”)

1. Na zrzucie jest kod, np. **HU-7F3K-2Q**, pakiet i kwota.
2. W panelu, w części **Hu-hu w kolejce**, znajdź ten sam kod (stuknij **Odśwież**, jeśli go jeszcze nie ma).
3. Stuknij **Zatwierdź 550** (kwota z pakietu), wpisz notkę dla gracza (np. „Za piękne hu-hu!”) i potwierdź.
   - **Inna kwota** — dajesz więcej albo mniej, niż prosił gracz.
   - **Odrzuć** — z notką, np. „Koza się nie przestraszyła”.
4. Gracz od razu widzi „Sowi Bank: wpłynęło … Wypluffków!” z Twoją notką.

Prośbę można zatwierdzić **tylko raz** — jeśli dostaniesz ten sam zrzut drugi raz, panel napisze „Ta prośba jest już
załatwiona — to może stary zrzut ekranu?”. Załatwione prośby są w rozwijanej liście **Załatwione** (z liczbą obok
nazwy); stan prośby to kolorowa plakietka: zielona „zatwierdzone”, różowa „odrzucone”. Kolejka i „Załatwione” pokazują
prośby **z ostatnich 30 dni**. Gracz może mieć najwyżej 3 czekające prośby naraz. Liczba czekających jest też w tytule
karty przeglądarki, np. „(2) Sowi Bank”.

## Doładowanie bez prośby, korekta

- **Doładuj ręcznie:** stuknij szybką kwotę (+50, +100, +500, +1000) albo wpisz własną (1–100 000), dopisz notkę,
  stuknij **Doładuj** i potwierdź.
- **Odejmij (korekta):** ta sama kwota zostanie odjęta (np. po pomyłce). Saldo nie spadnie poniżej zera.

## Zwrot zakupu

Karta **Ostatnie zakupy gracza (30 dni)** jest domyślnie **zwinięta** — liczba obok nazwy mówi, ile było zakupów.
Stuknij nazwę, żeby ją rozwinąć. Lista pokazuje zakupy **z ostatnich 30 dni**. Stuknij **Zwrot** przy rzeczy kupionej
przez pomyłkę i potwierdź — rzecz znika, a Wypluffki wracają do gracza.

**Zakupy wielokrotne (od 1 grudnia 2026):** paczki kupowane wiele razy — np. **ruchy do trybu bez końca** w Sowich
Trójkach („Garść ruchów” +5, „Worek ruchów” +15) — nie trafiają na tę listę, bo trafiają do **zapasu** gracza (stan
zapasu widać przy saldzie: „Zapasy — Ruchy w trybie bez końca (Sowie Trójki): 15”). Zakup widać w **Historii**
(„Zakup”). Gdyby trzeba było go cofnąć, doładuj ręcznie tę samą kwotę z notką (zapasu panel nie zmienia).

## Ogłoszenie i promocja

- **Ogłoszenie na górze Butiku** — dowolny tekst do 120 znaków, np. „Black Friday w Sowim Banku!”.
- **Promocja (%)** i **do dnia** — rabat na wszystkie rzeczy za Wypluffki do końca wybranego dnia (1–90%).
  Promocja 0 albo puste pole — bez promocji.
- Stuknij **Zapisz ogłoszenie i promocję**.
- **Reset** — usuwa ogłoszenie i promocję z Butiku jednym stuknięciem (po potwierdzeniu „Tak, usuń”); pola w panelu
  się czyszczą.

## Historia

Operacje **z ostatnich 30 dni**: data, zmiana (+/−), rodzaj (Doładowanie, Korekta, Zwrot, Zakup), kod albo rzecz,
notka i saldo po zmianie.

## Sowie Eventy

Event to historia, która łączy gry i ma własną nagrodę. Jest ich dziewięć:

| Event                         | Gość            | Co robi gracz                                                                                   | Nagroda                                                          |
| ----------------------------- | --------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Kto liże cukierki?            | Sowa Noir       | szuka siedmiu wskazówek, po jednej w siedmiu grach                                              | strój                                                            |
| Eliksir Dobrego Hu-hu         | Sowa Alchemik   | zbiera esencje na Sowiej Farmie                                                                 | gra Sowie Fiolki i strój                                         |
| Listy z Wysokiej Dziupli      | Sowa Czarodziej | roznosi osiem listów w ośmiu grach                                                              | strój                                                            |
| Bunt Tostera 3000             | Sowa Cyberpunk  | walczy na Sowiej Farmie w Neonowie i pokonuje Prezesa Tostera                                   | strój                                                            |
| Ostatnia czysta skarpetka     | Sowa Postapo    | zbiera zapasy i pierze ubrania na Sowiej Farmie                                                 | strój i nowa postać do walki na wyprawach                        |
| Sowiedźmin i Potwór z Grządek | Sowiedźmin      | szuka ekwipunku i śladów na Sowiej Farmie, warzy eliksiry w Sowich Fiolkach                     | strój i strach na wróble „Leszy”                                 |
| Pogotowie Duszkowe            | Sowa Duszkołap  | tropi osiem duszków w ośmiu grach i łapie je na strychu Dziupli                                 | strój i lampka z duszkami do Dziupli                             |
| Noc Żywych Warzyw             | Sowa Zombie     | broni pola na Sowiej Farmie i szuka z lekarzami leku na zarazę                                  | strój i Koza Kamerdyner, która zostaje w domu na Farmie i pomaga |
| Krytyczne Hu-hu               | Koza Kamerdyner | szuka kostek i podręczników w dziewięciu grach, a przy stole w Dziupli rozgrywa cztery przygody | strój i Złota k20 do Dziupli z codzienną wróżbą                  |

Karta **Sowie Eventy** jest na początku zwinięta — stuknij jej nagłówek, żeby
ją rozwinąć (i jeszcze raz, żeby zwinąć). Zielona plakietka **włączony** w nagłówku mówi, że jakiś event trwa. W środku
jest każdy event, jego stan i postęp gracza (z chwili otwarcia panelu).

**Naraz trwa jeden event.** Dopóki któryś jest włączony, przyciski pozostałych są zablokowane, a nad nimi jest zdanie
„Najpierw wyłącz…”. Żeby zmienić event, stuknij **Wyłącz** przy pierwszym, a potem **Włącz** przy drugim.

- **Włącz** — gracz zobaczy gościa w oknie Dziupli od razu, nawet gdy ma ją otwartą.
- **Wyłącz** — event znika, ale postęp gracza zostaje zapisany. „Włącz” wraca do tego samego miejsca.
- **Powtórz od nowa** — gracz zaczyna event od zera. Zdobyty strój, gra, postać do walki, strach na wróble, lampka, Złota k20 i Koza Kamerdyner w domu zostają mu na zawsze, a za kolejne ukończenie
  dostaje 15 piórek. Każda powtórka to nowa „edycja” z kolejnym numerem.
- **w przygotowaniu** — eventu nie da się jeszcze włączyć.

„Sowiedźmin”, „Noc Żywych Warzyw” i „Krytyczne Hu-hu” wymagają gry Sowie Fiolki: gracz dostaje ją za event „Eliksir Dobrego Hu-hu”.

Przyciski potrzebują internetu.

## Kopia zapasowa i przywracanie

Karta **Kopia zapasowa** na dole panelu (widać ją także, gdy portfela jeszcze nie ma).

- **Pobierz kopię zapasową** — panel czyta wszystkie dane SowieGry: profil gracza, gry z historią wyników i portfel
  Wypluffków z prośbami i historią. Najpierw pokazuje podsumowanie: datę kopii, liczbę dokumentów, gry, saldo
  i poziom Sowiej Akademii. Stuknij **Zapisz plik** — telefon (albo komputer) pobierze plik
  `sowiegry-kopia-RRRR-MM-DD-GG-MM.json`. Schowaj go w bezpiecznym miejscu (np. na dysku w chmurze).
- **Przywróć z pliku** — wybierz plik kopii. Panel sprawdza, czy to pełna kopia SowieGry i czy nikt jej nie zmieniał
  (suma kontrolna). Zły albo obcy plik jest odrzucany z wyjaśnieniem i niczego nie zmienia.
- Przy dobrym pliku zobaczysz, co jest w kopii, co jest teraz w bazie i co się zmieni („do zapisania”, „do
  usunięcia”, „bez zmian”). Stuknij **Przywróć tę kopię**, a potem **Tak, przywróć**.
- Zanim panel cokolwiek zmieni, **pobiera plik z kopią obecnego stanu**
  (`sowiegry-kopia-przed-przywroceniem-….json`) — gdyby coś było nie tak, tym plikiem cofniesz przywrócenie.
- Po przywróceniu dane w bazie są dokładnie takie jak w pliku (z datami), a dokumenty, których w kopii nie było, są
  usuwane. Panel sam sprawdza wynik: „Baza jest zgodna z kopią 1:1.”
- Najlepiej przywracać, gdy gra na telefonie gracza jest zamknięta. Otwarta gra w tym czasie nic nie zapisuje,
  a potem sama się przeładuje z przywróconymi danymi.
- Bez internetu przywracanie może się przerwać w połowie — panel powie, ile zmian zapisał. Wtedy przywróć ten sam plik
  jeszcze raz.

## Dobrze wiedzieć

- Panel potrzebuje internetu (u góry: „połączono” albo „bez internetu”).
- SowieGry mają jednego gracza i jednego admina, więc panel nie ma zaawansowanych zabezpieczeń — hasło jest
  zapisane w kodzie strony.
- Wypluffki nie są prawdziwe. Koza nie ucierpiała.
