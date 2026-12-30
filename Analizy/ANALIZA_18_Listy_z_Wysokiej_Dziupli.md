# Analiza 18 — event „Listy z Wysokiej Dziupli” (Sowa Czarodziej)

Data: 2026-12-30. Prośba właściciela: `UWAGI_WLASCICIELA.md`, wiersz K28 („Ma być stylizowany na Harrego Pottera. Sowa
będzie roznosić listy różnym postaciom.”). Plan i od razu wdrożenie; opis gotowego kodu jest w
`../SowieEventy/docs/Documentation.md`.

## 1. W skrócie

- **Pomysł:** szkoła magii, nocny zamek, okrągłe okulary, szalik w paski, różdżka i listy z lakową pieczęcią. Sowa
  Czarodziej zaczarowała miotłę, a ta odleciała bez niej. Sówka roznosi więc osiem listów.
- **Osiem gier, osiem listów.** W każdej grze czeka jeden adresat. Doręczony list można przeczytać w Dziupli, razem
  z odpowiedzią.
- **Finał:** na dnie torby leży dziewiąty list, bez adresu. Gracz rzuca trzy zaklęcia: łączy palcem gwiazdki różdżką.
  List okazuje się zaproszeniem do szkoły dla Sówki.
- **Nagroda:** strój „Sowa Czarodziej” na zawsze. Za powtórkę 15 piórek i nowa pieczątka.
- **Rules bez zmian.** Postęp i nagroda są w tych samych polach profilu co w poprzednich eventach.

## 2. Nazwy i rysunki

Strona jest publiczna, a „Harry Potter” to znak towarowy. Dlatego event ma tylko **styl** szkoły magii: wszystkie
nazwy (Wysoka Dziupla, Świeć-hu!), postacie, teksty i rysunki są własne. Nie ma w nim imion, herbów, nazw domów, cytatów
ani czcionki z książek i filmów.

## 3. Adresaci

| List       | Gra             | Kto dostaje                     | Kiedy                                                        |
| ---------- | --------------- | ------------------------------- | ------------------------------------------------------------ |
| `dymek`    | Sowia Ucieczka  | Pan Dymek nad Miastem           | w biegu od 1200 m, co 300 m; po słabszym biegu bliżej        |
| `dzik`     | Sowie Tory      | Dzik na festiwalu roślin        | w biegu od 1500 m, co 250 m; po słabszym biegu bliżej        |
| `chmurka`  | Sowa w Chmurach | Chmurka Kapka                   | w locie od 300 m, co 60 m; po słabszym locie bliżej          |
| `kozka`    | Sowie Ogrody    | Złota Kózka                     | po jednej złapanej złotej kózce następna czeka na list       |
| `sasiadki` | Łącz i Hoduj    | Sąsiadki zza ściany             | po 2 zamówieniach koperta jest na kartach, przy trzecim list |
| `myszka`   | Sowie Trójki    | Myszka spod kafelka             | po 2 wygranych planszach wygląda spod kafelka                |
| `roman`    | Sowia Farma     | Wujek Roman (skrzynka na listy) | po 2 nocach skrzynka stoi na ulicy Sowiogrodu                |
| `babcia`   | Sowi Pupil      | Babcia Uszatka                  | po 4 czynnościach opieki (karmienie, mycie, zabawa…)         |

Progi są trochę niższe niż w śledztwie Sowy Noir, bo gier jest więcej. Sowich Fiolek nie ma na liście: to gra do
zdobycia, więc nie każdy ją ma.

## 4. Co trzeba dopisać do silnika

1. Każde zadanie może mieć własny rysunek (`svg`): w grze widać adresata, a nie ten sam znaczek wszędzie.
2. Napisy „Wskazówka!” wpisane na stałe w dwóch grach (Farma, Łącz i Hoduj) bierze się z danych eventu.
3. Lista w Dziupli: imię adresata, nazwa gry, a po doręczeniu przycisk „Czytaj” z listem i odpowiedzią.
4. Sowi Pupil pierwszy raz bierze udział w evencie: podaje silnikowi licznik opieki (bez głaskania).

Oba wcześniejsze eventy działają bez zmian.

## 5. Finał — trzy zaklęcia

Plansza to nocne niebo z numerowanymi gwiazdkami. Gracz prowadzi palec od gwiazdki do gwiazdki albo stuka je po kolei.
Różdżka zostawia świetlistą linię. Pomyłka nic nie kosztuje, oderwanie palca też nie, a następna gwiazdka po chwili sama
mruga. „Pomóż mi” dorysowuje jedną linię.

| Zaklęcie   | Kształt | Skutek                          |
| ---------- | ------- | ------------------------------- |
| Świeć-hu!  | gwiazda | koperta zaczyna świecić         |
| Pokaż-hu!  | klucz   | na kopercie widać „Do: Sówki”   |
| Otwórz-hu! | sowa    | pęka pieczęć i list się otwiera |

## 6. Kolejność prac

1. Silnik i dane eventu, `gotowy: false` (poprzednie eventy bez zmian).
2. Rysunki, strój, finał.
3. Testy i dokumentacja.
4. Pełne testy, `gotowy: true`, publikacja. Event włącza właściciel w panelu admina.
5. Atlas grafik w osobnym commicie.
