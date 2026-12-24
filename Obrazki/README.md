# Fotografie w Galerii Sów

Folder zawiera 71 fotografii (sowy, kozy, humbaki, rośliny ozdobne, od 2026-12-01 także warchlak i gołąb, od 2026-12-06 — za kopalnię Sowiej Farmy — ćmy i geoda ametystu, a od 2026-12-08 — za przyjaźnie w Sowiej Farmie — sowy razem) wykorzystywanych jako odblokowywane nagrody w grze. Pliki zostały pobrane z serwisu Pexels i technicznie przetworzone na potrzeby projektu: wykadrowane do proporcji 4:3, zmniejszone do 1200 × 900 px oraz skompresowane jako progresywne pliki JPEG.

**Podmiany (2026-11-01, uwaga G5):** zdjęcia nr 2, 12, 22, 25 i 26 były bardzo podobnymi ujęciami tej samej sowy co
inne zdjęcia Galerii (nr 2 — ta sama fotografia co nr 1, tylko przybliżona). Dostały nowe fotografie pod tymi samymi
numerami (identyfikatory `owl-02`, `owl-12`, `owl-22`, `owl-25`, `owl-26` i wymagania bez zmian — odblokowane zdjęcia
zostają odblokowane); pliki mają nowe nazwy, żeby telefony nie pokazywały starych zdjęć z pamięci aplikacji.

**Nowe fotografie (2026-11-02, uwaga G4):** zdjęcia nr 31–40 (`owl-31` … `owl-40`) odblokowują nowe treści: krainy ponad
Kosmosem w Sowie w Chmurach (1900, 3100 i 5100 m), nowe rozdziały Sowich Ogrodów (6, 9 i 14 ukończonych), diamentowe
i tęczowe rośliny oraz nowe pomieszczenia w Łącz i Hoduj (12 i 16). Odpowiedź na pytanie 8b z Analizy 4: „Zaskocz mnie i sam wgraj”.

**Nowe fotografie (2026-11-23, uwaga G7):** „Trzeba będzie rozbudować galerię do odblokowania o zdjęcia sów, kóz,
wielorybów oraz roślin ozdobnych. Możesz wybrać z Pexels.” — zdjęcia nr 41–55 (`owl-41` … `owl-55`, pole `kind`
w `shared/owl-gallery.js`): 3 sowy gatunków, których w Galerii nie było (puszczak mszarny, syczek, sowa śnieżna
z bliska), 4 kozy (`koza-…`), 4 humbaki (`humbak-…`) i 4 rośliny ozdobne — Monstery i storczyki (`roslina-…`).
Wymagania: złapane kózki, rejsy z humbakiem, ukończone kampanie Sowich Torów, rozdziały Sowich Ogrodów, kózki
i hybrydy w Łącz i Hoduj, wysokość w Sowie w Chmurach, poziom i osiągnięcia Sowiej Akademii. W zakładce „Galeria”
nowy filtr rodzaju: Sowy, Kozy, Humbaki, Rośliny. Miniatury: `node scripts/make-thumbs.cjs <pliki>` (tylko nowe).

**Zdjęcia za Sowie Trójki (2026-11-23, etap M5):** nr 56–58 — pisklę puszczyka kreskowanego (10 wyklutych piskląt),
fioletowy storczyk (60 gwiazdek) i kozioł z profilu (poziom 45 — trzy pierwsze rozdziały; od 2026-12-01 gra ma 90 poziomów).

**Zdjęcia za Sowią Farmę (2026-12-01, etap F9; Analiza 8 rozdz. 15.2, decyzja 15 — „także warchlaki i gołębie”):**
nr 59–64 — sowa jarzębata na płocie (15 zebranych plonów), warchlak na grzbiecie mamy (10 przepędzonych gołębi
i dzików), gołąb o pomarańczowym oku (30 przepędzonych), dwie kózki z farmy (10 zamówień z tablicy), świeże rzodkiewki
(15 gatunków roślin) i pole słoneczników o świcie (113. dzień farmy — cały rok; do 2026-12-02 — 57. dzień). Warchlak i gołąb mają nowy rodzaj
w filtrze Galerii: **Farma**. Zdjęcia pobrane z serwisu Pexels (CDN `images.pexels.com`), wykadrowane do 4:3 i zapisane
jako progresywne JPEG 1200 × 900 (jakość 82); miniatury: `node scripts/make-thumbs.cjs <pliki>`.

**Zdjęcia za kopalnię Sowiej Farmy (2026-12-06, etap K9; Analiza 9 rozdz. 12 — „ćmy, kryształy, sowa w dziupli,
kózka na skałach”):** nr 65–69 — sowa w dziupli (5. poziom kopalni), ćma księżycowa (pierwszy pokonany boss wyprawy),
ćma atlas (100 przepędzonych ciem i szkodników), geoda ametystu (20. poziom kopalni) i kózka na skale (3 obronione
kózki). Ćmy i geoda mają rodzaj **Farma**, sowa — **Sowy**, kózka — **Kozy**. Pobrane z CDN Pexels w szerokości
1800 px, wykadrowane do 4:3 (środek; sowa i ćma atlas nieco wyżej), zapisane jako progresywne JPEG 1200 × 900
(jakość 82, bez metadanych); miniatury: `node scripts/make-thumbs.cjs <pliki>`.

**Podmiana (2026-12-24):** nr 65 było tą samą fotografią co nr 26 (Pexels 19898940). Teraz to puchacz zerkający
z dziupli (Pexels 3890) w nowym pliku; identyfikator `owl-65` i warunek (5. poziom kopalni) bez zmian.

**Zdjęcia za przyjaźnie w Sowiej Farmie (2026-12-08, etap P6 etapu 3; Analiza 9 rozdz. 10.9 — „sowy siedzące
razem”):** nr 70–71 — przytulone sóweczki (pierwszy przyjaciel z 10 kwiatkami) i sąsiadki z dziupli (30 podarowanych
prezentów). Oba mają rodzaj **Sowy**. Pobrane z CDN Pexels, wykadrowane do 4:3 (przytulone sóweczki — prawie cała
szerokość od górnej krawędzi, sąsiadki — pas ze środka z dziuplą), zapisane jako progresywne JPEG 1200 × 900
(jakość 82, bez metadanych); miniatury: `node scripts/make-thumbs.cjs <pliki>`.

## Licencja

Fotografie są używane na warunkach **Pexels License**:

- można je pobierać i wykorzystywać bezpłatnie;
- można je modyfikować;
- podanie autora nie jest wymagane, ale jest zalecane;
- nie wolno sprzedawać niezmodyfikowanych kopii ani rozpowszechniać ich jako zasobów konkurencyjnego serwisu stockowego lub tapetowego.

Pełne, aktualne warunki: https://www.pexels.com/license/

Galeria pokazuje autora lub informację o twórcy w serwisie Pexels oraz odnośnik do strony źródłowej każdej fotografii. Pexels nie wymaga atrybucji, ale projekt zachowuje źródła dla przejrzystości.

## Źródła

| Plik                           | Autor / identyfikator Pexels         | Strona źródłowa                        |
| ------------------------------ | ------------------------------------ | -------------------------------------- |
| `sowa-01-puchata.jpg`          | tkirkgoz                             | https://www.pexels.com/photo/13681325/ |
| `sowa-02-zlota-plomykowka.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/1526404/  |
| `sowa-03-na-pniu.jpg`          | Erik Karits                          | https://www.pexels.com/photo/25559342/ |
| `sowa-04-portret.jpg`          | Regan Dsouza                         | https://www.pexels.com/photo/29082522/ |
| `sowa-05-na-dachu.jpg`         | Erik Karits                          | https://www.pexels.com/photo/10586311/ |
| `sowa-06-zielone-tlo.jpg`      | tkirkgoz                             | https://www.pexels.com/photo/17103408/ |
| `sowa-07-spojrzenie.jpg`       | petraryan                            | https://www.pexels.com/photo/33228723/ |
| `sowa-08-na-trawie.jpg`        | Marian Havenga                       | https://www.pexels.com/photo/25728668/ |
| `sowa-09-w-koszyku.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/5237476/ |
| `sowa-10-na-galezi.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/23654842/ |
| `sowa-11-dwie-uszate.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/4823989/ |
| `sowa-12-plomykowki-w-budce.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/5653375/ |
| `sowa-13-mloda-puszczykowata.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/27067203/ |
| `sowa-14-w-promieniach.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/17817497/ |
| `sowa-15-w-zieleni.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/23490342/ |
| `sowa-16-keila.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/15994322/ |
| `sowa-17-uralska.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/3848270/ |
| `sowa-18-na-konarku.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/24012047/ |
| `sowa-19-puszczyk.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/19892683/ |
| `sowa-20-na-trawie.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/19065539/ |
| `sowa-21-ciekawska.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/31330685/ |
| `sowa-22-sowka-na-blekicie.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/18972508/ |
| `sowa-23-uszata-na-ziemi.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/19065545/ |
| `sowa-24-lesny-maluch.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/7190228/ |
| `sowa-25-sniezna-na-polu.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/18529618/ |
| `sowa-26-w-dziupli.jpg` | Anne-Marie Gionet-Lavoie | https://www.pexels.com/photo/19898940/ |
| `sowa-27-kolumbijska.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/28699294/ |
| `sowa-28-puszczykowata-na-drzewie.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/24012038/ |
| `sowa-29-norkowa-na-lace.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/5651223/ |
| `sowa-30-wiosenna-rodzina.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/31922777/ |
| `sowa-31-oczy-puchacza.jpg` | Pexels — Jean van der Meulen | https://www.pexels.com/photo/1543417/ |
| `sowa-32-plomykowka-w-locie.jpg` | Pexels — Mark A Jenkins | https://www.pexels.com/photo/24035369/ |
| `sowa-33-puchacz-nad-laka.jpg` | Pexels — Manuel Torres Garcia | https://www.pexels.com/photo/27043544/ |
| `sowa-34-zza-pnia.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/12232364/ |
| `sowa-35-sowka-w-cieniu.jpg` | Pexels — Kalidasan Gopi | https://www.pexels.com/photo/19182794/ |
| `sowa-36-kto-tam.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/31338878/ |
| `sowa-37-czarno-biala.jpg` | Pexels — Stuart Robinson | https://www.pexels.com/photo/33615139/ |
| `sowa-38-puchacz-wirginijski.jpg` | Pexels — Leonardo Merlo | https://www.pexels.com/photo/28794105/ |
| `sowa-39-dwie-pojdzki.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/7002648/ |
| `sowa-40-norkowa-na-kamieniu.jpg` | Pexels — Stefan Messing | https://www.pexels.com/photo/3622695/ |
| `sowa-41-puszczak-mszarny.jpg` | Pexels — Alexas Fotos | https://www.pexels.com/photo/10768565/ |
| `sowa-42-syczek-w-rozwidleniu.jpg` | Pexels — Bitnik Gao | https://www.pexels.com/photo/30345313/ |
| `sowa-43-sniezna-z-bliska.jpg` | Pexels — Charles Pragnell | https://www.pexels.com/photo/2524403/ |
| `koza-44-usmiechniete-kozlatko.jpg` | Pexels — BLAXTAR ESSENTIALS | https://www.pexels.com/photo/9733333/ |
| `koza-45-mala-wspinaczka.jpg` | Pexels — David Selbert | https://www.pexels.com/photo/7516858/ |
| `koza-46-kozia-rodzina.jpg` | Pexels — waqed walid | https://www.pexels.com/photo/15323161/ |
| `koza-47-laciata-na-lace.jpg` | Pexels — Thomas P | https://www.pexels.com/photo/17047218/ |
| `humbak-48-w-skoku.jpg` | Pexels — Andre Estevez | https://www.pexels.com/photo/3309869/ |
| `humbak-49-kto-tu-plywa.jpg` | Pexels — Andre Estevez | https://www.pexels.com/photo/3309785/ |
| `humbak-50-mama-i-maluch.jpg` | Pexels — Elianne Dipp | https://www.pexels.com/photo/4802101/ |
| `humbak-51-ogon-nad-oceanem.jpg` | Pexels — Stefanie Klenner | https://www.pexels.com/photo/4786532/ |
| `roslina-52-monstera-albo.jpg` | Pexels — Huy Phan | https://www.pexels.com/photo/8284916/ |
| `roslina-53-monstera-w-wazonie.jpg` | Pexels — Lisa Fotios | https://www.pexels.com/photo/1831126/ |
| `roslina-54-rozowy-storczyk.jpg` | Pexels — Emil Mondoa | https://www.pexels.com/photo/12701202/ |
| `roslina-55-bukiet-storczykow.jpg` | Pexels — Miguel Marmolejos Fernández | https://www.pexels.com/photo/4607177/ |
| `sowa-56-piskle-puszczyka.jpg` | Pexels — Andrew Patrick Photo | https://www.pexels.com/photo/23897177/ |
| `roslina-57-fioletowy-storczyk.jpg` | Pexels — Giovana Spiller | https://www.pexels.com/photo/13617457/ |
| `koza-58-koziol-z-profilu.jpg` | Pexels — Michelle Chadwick | https://www.pexels.com/photo/30672371/ |
| `sowa-59-na-plocie.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/18714247/ |
| `warchlak-60-na-grzbiecie-mamy.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/7449050/ |
| `golab-61-pomaranczowe-oko.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/757182/ |
| `koza-62-dwie-kozki-na-lace.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/933648/ |
| `roslina-63-rzodkiewki.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/12612096/ |
| `roslina-64-pole-slonecznikow.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/17843985/ |
| `sowa-65-puchacz-w-dziupli.jpg` | Pexels — ClickerHappy | https://www.pexels.com/photo/3890/ |
| `cma-66-ksiezycowa.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/34064610/ |
| `cma-67-atlas.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/920596/ |
| `krysztaly-68-geoda-ametystu.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/34703308/ |
| `koza-69-na-skale.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/20171503/ |
| `sowa-70-przytulone-soweczki.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/5880971/ |
| `sowa-71-sasiadki-z-dziupli.jpg` | Pexels — twórca na stronie źródłowej | https://www.pexels.com/photo/19405034/ |

## Zasady dalszej rozbudowy

Przed dodaniem kolejnej fotografii należy:

1. sprawdzić licencję na stronie źródłowej;
2. zapisać autora, stronę źródłową i warunki użycia;
3. przeskalować zdjęcie do maksymalnie 1200 × 900 px;
4. usunąć zbędne metadane i zoptymalizować rozmiar pliku;
5. dopisać fotografię do katalogu w `shared/owl-gallery.js` oraz do testów.
