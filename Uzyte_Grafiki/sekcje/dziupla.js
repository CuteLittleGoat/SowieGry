// Atlas grafik — dział 2: Sowia Dziupla, menu, Sowi Butik i ikonki interfejsu (shared/dziupla/, shared/menu/,
// shared/ui/, assets/icons/).
import { CHAINS } from "../../LaczIHoduj/config.js";
import {
  cushionSvg,
  NAV_ICONS,
  rugSvg,
  toySvg,
  VIP_ICONS,
  vendingSvg,
  wardrobeSvg,
  ceilingSvg,
  windowSvg,
  WYPLUFFKA_SVG,
} from "../../shared/dziupla/art.js";
import { SHOP_ICON_IDS, shopIcon, UI_ICON_IDS, uiIcon } from "../../shared/dziupla/butik-icons.js";
import { drawPotPlant, plantShapesFor } from "../../shared/dziupla/plants.js";
import { createArtState, drawCardArt } from "../../shared/menu/games.js";
import { ACHIEVEMENTS } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICON_IDS, ACHIEVEMENT_ICONS } from "../../shared/meta/achievement-icons.js";
import { skinTransform } from "../../shared/meta/shop.js";
import { CATALOG, itemById, KINDS } from "../../shared/meta/wypluffki.js";
import { ICONS } from "../../shared/ui/icons.js";
import { WORLD_ICON_IDS, worldIcon } from "../../shared/ui/world-icons.js";
import {
  alchemikSwatch,
  cyberpunkSwatch,
  czarodziejSwatch,
  duszkolapSwatch,
  ghostSwatch,
  mistrzSwatch,
  noirSwatch,
  postapoSwatch,
  sowiedzminSwatch,
  zombieSwatch,
} from "../../shared/ui/swatch.js";
import { SPRITES } from "../../shared/world/catalog.js";
import { atlasOf, drawSprite, drawSvg, item, worldAtlas } from "../kit.js";

const DZIUPLA = ["Sowia Dziupla"];
// Rysowanie karty z kodu SVG gry.
const svg = (text, options) => (context, w, h) => drawSvg(context, text, w, h, options);

const OUTFITS = {
  none: "Bez dodatku",
  bow: "Kokardka",
  glasses: "Okulary",
  flowerCrown: "Wianek",
  gardenerHat: "Kapelusz ogrodnika",
  cap: "Czapka z daszkiem",
  scarf: "Szalik",
  backpack: "Plecak",
  bubbleTrail: "Ślad bąbelków",
  crown: "Korona",
  bowTie: "Muszka",
  headphones: "Słuchawki",
  beanie: "Czapka z pomponem",
};

// Gdzie jeszcze widać ikonkę Butiku (zadanie 6.12: piórko zamiast emoji 🪶 przy liczniku piórek Dziupli).
const UI_WHERE = {
  piorko: "Od 2026-12-21 także przy liczniku piórek na górnym pasku Sowiej Dziupli.",
};

const UI_NAMES = {
  piorko: ["Piórko", "Piórko — waluta Sowiej Akademii (ceny za piórka)."],
  klodka: ["Kłódka", "Rzecz zamknięta — jeszcze nie do kupienia albo nie do zdobycia."],
  ogloszenie: ["Ogłoszenie", "Ogłoszenie Sowiego Banku (megafon)."],
  klepsydra: ["Klepsydra", "Oferta dnia — kończy się o północy."],
  jajko: ["Jajko-niespodzianka", "Sowie jajko-niespodzianka w Butiku."],
  reklama: ["Reklama", "Żartobliwa „reklama” za 0 Wypluffków."],
  prezent: ["Prezent", "Ikonka zastępcza dla rzeczy bez własnego rysunku."],
  sowa: ["Sowa", "Zakładka „Sówka” w Butiku."],
  aparat: ["Aparat", "Zdjęcia i obrazki (np. obrazek w Dziupli)."],
  wieloryb: ["Wieloryb", "Sowi Klub — poziom Humbak („dla wielorybów”)."],
  blysk: ["Błysk premium", "Oznaczenie rzeczy premium w Dekoratorze Dziupli."],
};

const ICON_NAMES = {
  pause: "Pauza",
  play: "Graj",
  restart: "Zagraj jeszcze raz",
  help: "Pomoc",
  settings: "Ustawienia",
  wardrobe: "Garderoba",
  home: "Do menu",
  close: "Zamknij",
  back: "Wstecz",
  star: "Gwiazdka",
  games: "Gry",
  guide: "Jak grać",
  gallery: "Galeria",
  owl: "Sowa",
  cloud: "Zapis w chmurze",
  cloudOk: "Zapisano w chmurze",
  cloudOff: "Bez połączenia",
  heart: "Serduszko",
  lock: "Zamknięte",
  next: "Dalej",
  image: "Obrazek",
  download: "Pobierz",
  share: "Udostępnij",
};

const CARD_GAMES = [
  ["runner", "Sowia Ucieczka"],
  ["jumper", "Sowa w Chmurach"],
  ["sowa3", "Sowie Tory"],
  ["ogrody", "Sowie Ogrody"],
  ["szklarnia", "Łącz i Hoduj"],
  ["trojki", "Sowie Trójki"],
  ["farma", "Sowia Farma"],
  ["fiolki", "Sowie Fiolki"],
  ["pupil", "Sowi Pupil"],
];
const WYGLAD_KARTY = {
  pupil:
    "Sówka i trzy Maluszki w koszykach: Kózka, Sówka i Humbaczek. Podskakują na zmianę, a nad nimi lecą serduszka.",
  fiolki: "Sówka patrzy, jak przechylona fiolka dolewa złotą esencję do sąsiedniej, a ta dostaje korek.",
};
// Zrzuty na planszy „Jest też Sowia Farma!” w wersji demo (assets/demo/farma-<nazwa>.webp): [nazwa, podpis, co widać].
const ZRZUTY_FARMY = [
  ["pole", "Pole", "Sówka na ścieżce przed polem pełnym dojrzałych warzyw, niżej studnia i dach domu."],
  ["miasto", "Sowiogród", "Ulica miasteczka z Warsztatem i Stolarnią, przed nimi mieszkańcy i kózka."],
  ["zagroda", "Zagroda", "Płotek pod daszkiem w paski, a za nim roślinki z główkami krówki, kurki, świnki i owieczki."],
  ["las", "Las za farmą", "Polana z chochlikami, piórkami i stosem pilnych maili, wyżej mgiełka."],
  ["kopalnia", "Kopalnia", "Sówka w kapeluszu poszukiwaczki skarbów wśród kamieni i ciem."],
];
// Co Sówka nosi w stroju zdobytym za Sowi Event.
const STROJ_EVENTU = {
  noir: "kapelusz detektywa i prochowiec",
  alchemik: "gogle na czole i pelerynę w gwiazdki",
  czarodziej: "szatę, szalik, okrągłe okulary i spiczastą czapkę",
  cyberpunk: "świecące gogle, neonową czuprynę i ciemną kurtkę z różowymi paskami",
  postapo:
    "skórzaną kurtkę bez jednego rękawa, czerwoną chustę w kropki, oponę na ramieniu, plaster na głowie i pas ze skarpetkami",
  sowiedzmin: "białą kitkę, plasterek na policzku, kubraczek z ćwiekami, amulet z głową sowy i dwa miecze na plecach",
  duszki: "kombinezon z naszywką, czołówkę i turkusowy odkurzacz babci na plecach, z rurą przez ramię",
  zombie: "zieloną, niewyspaną minę, piżamę w paski z łatką, opaskę do spania i kiełek na głowie",
  mistrz: "bordowy płaszcz z kapturem i złotą lamówką, zapinkę ze złotej k20, ołówek za uchem i woreczek na kostki",
};

// Nazwa i opis rzeczy z Sowiego Butiku: dodatek Sówki, dłuższe kózki albo rzecz za Wypluffki.
function shopLabel(id) {
  if (id.startsWith("outfit:"))
    return [OUTFITS[id.slice(7)] || id, "Dodatek Sówki za piórka (Sowi Butik, zakładka „Sówka”)."];
  if (id === "kozki")
    return ["Dłuższe kózki", "Ulepszenie za piórka: kózki-moce działają dłużej w grach zręcznościowych."];
  const entry = itemById(id);
  if (!entry) return [id, "Rzecz z Sowiego Butiku."];
  return [entry.label, `${KINDS[entry.kind]?.label || "Rzecz"} za Wypluffki: ${entry.text}`];
}

// Ikona aplikacji (assets/icons/icon.svg) jako tekst SVG.
const iconFile = async () => (await fetch(new URL("../../assets/icons/icon.svg", import.meta.url))).text();

// Gry, których dotyczy osiągnięcie (pole „Gra” karty); bez wpisu — Sowia Akademia i Sowia Farma.
const ACHIEVEMENT_GAMES = Object.freeze({
  "pierwsze-kroki": ["wszystkie gry"],
  zbieraczka: ["Sowia Ucieczka", "Sowa w Chmurach", "Sowie Tory"],
  "kozia-przyjaciolka": ["Sowia Ucieczka", "Sowa w Chmurach", "Sowie Tory"],
  "mistrzyni-unikow": ["Sowia Ucieczka", "Sowa w Chmurach", "Sowie Tory"],
  "przyjaciolka-humbaka": ["Sowia Ucieczka", "Sowa w Chmurach", "Sowie Tory"],
  maratonka: ["Sowia Ucieczka"],
  "mistrzyni-torow": ["Sowie Tory"],
  podniebna: ["Sowa w Chmurach"],
  ogrodniczka: ["Sowie Ogrody"],
  architektka: ["Łącz i Hoduj"],
  hodowczyni: ["Łącz i Hoduj"],
  wytrwala: ["Sowia Ucieczka", "Sowa w Chmurach", "Sowie Tory"],
  "trojkowa-sowka": ["Sowie Trójki"],
  "sowie-gniazdo": ["Sowie Trójki"],
  prymuska: ["wszystkie gry"],
  "pierwsza-fiolka": ["Sowie Fiolki"],
  "pelny-stojak": ["Sowie Fiolki"],
  "wielkie-dzielo": ["Sowie Fiolki"],
  "wlasna-receptura": ["Sowie Fiolki"],
  "nowy-domownik": ["Sowi Pupil"],
  "ale-zmiana": ["Sowi Pupil"],
  "smakowanie-swiata": ["Sowi Pupil"],
  "dzielny-pacjent": ["Sowi Pupil"],
  "duma-opiekuna": ["Sowi Pupil"],
  "cala-gromadka": ["Sowi Pupil"],
});

// Ikonki Sowiego Świata (shared/ui/world-icons.js): [nazwa, co przedstawia, kiedy się wyświetla, gry].
const WORLD_NAMES = {
  glosnik: [
    "Głośnik — muzyka włączona",
    "Lawendowy głośnik z fioletowym lejkiem i dwiema błękitnymi falami dźwięku.",
    "W prawym górnym rogu wersji demo (demo.html), gdy muzyka menu gra (dawniej emoji głośnika).",
    ["wersja demo"],
  ],
  "glosnik-cichy": [
    "Głośnik — muzyka wyłączona",
    "Ten sam lawendowy głośnik z różowym krzyżykiem zamiast fal.",
    "W prawym górnym rogu wersji demo po wyciszeniu muzyki menu (dawniej emoji przekreślonego głośnika).",
    ["wersja demo"],
  ],
  sowka: [
    "Sówka — ekran hasła i wczytywania",
    "Główka Sówki z przodu (ta sama co Sówka w Sowim Butiku): brązowa, z uszkami, dużymi oczami, pomarańczowym dziobkiem, różowymi policzkami i białym błyskiem.",
    "Nad polem hasła na ekranie „Hasło sowy”, na sówce „Wczytuję postęp…”, a mała — na końcu komunikatu „Hu-hu? To nie to hasło” i tytułu okna „Nowszy postęp” (dawniej emoji sowy); od części I5 także pierwsza w rzędzie nad tytułem ekranu hasła panelu Sowiego Banku.",
    ["wszystkie gry", "menu", "Sowi Bank (panel)"],
  ],
  oko: [
    "Oczko — pokaż hasło",
    "Białe oko z niebieską tęczówką, ciemną źrenicą, białym błyskiem i trzema rzęsami u góry.",
    "Na przycisku „Pokaż hasło” obok pola hasła, gdy hasło jest ukryte (dawniej emoji oka) — na ekranie „Hasło sowy” i (od części I5) na ekranie hasła panelu Sowiego Banku.",
    ["wszystkie gry", "menu", "Sowi Bank (panel)"],
  ],
  "oko-zamkniete": [
    "Oczko zamknięte — ukryj hasło",
    "Zamknięte oko: lawendowa kopułka powieki z białym błyskiem i trzema rzęsami w dół.",
    "Na żółtym przycisku „Ukryj hasło” obok pola hasła, gdy wpisane hasło jest widoczne — na ekranie „Hasło sowy” i (od części I5) na złotym przycisku ekranu hasła panelu Sowiego Banku.",
    ["wszystkie gry", "menu", "Sowi Bank (panel)"],
  ],
  lisc: [
    "Liść — waluta liści",
    "Zielony liść z jasnymi żyłkami, ogonkiem i białym błyskiem.",
    "W portfelu w rogu ekranu Łącz i Hoduj przy liczbie liści i przy cenach w Kramie ogrodnika (dawniej emoji listka).",
    ["Łącz i Hoduj"],
  ],
  gwiazdka: [
    "Gwiazdka odnowy",
    "Złota pięcioramienna gwiazdka z jaśniejszym środkiem i białym błyskiem.",
    "W portfelu w rogu ekranu Łącz i Hoduj przy liczbie gwiazdek i na karcie „Gwiazdka odnowy” w Kramie ogrodnika (dawniej emoji gwiazdki).",
    ["Łącz i Hoduj"],
  ],
  klodka: [
    "Kłódka — zamknięte pomieszczenie",
    "Złota kłódka ze srebrnym pałąkiem, ciemną dziurką od klucza i białym błyskiem.",
    "W oknie „Pomieszczenia szklarni” przed napisem „Najpierw: …” przy pomieszczeniach, których jeszcze nie można odnawiać (dawniej emoji kłódki).",
    ["Łącz i Hoduj"],
  ],
  humbak: [
    "Humbak z fontanną",
    "Granatowy humbak z boku (patrzy w lewo, jak w Sowim Butiku) z jasnymi prążkami, płetwą i błękitną fontanną wody.",
    "Na przycisku „Basen Humbaka — zagraj!” nad planszą Łącz i Hoduj, gdy humbak zaprasza do basenu (dawniej emoji wieloryba).",
    ["Łącz i Hoduj"],
  ],
  kram: [
    "Kram — daszek straganu",
    "Budka z różowo-białym daszkiem w paski, drewnianą ladą i dwiema doniczkami z listkami.",
    "Na górze okna „Kram ogrodnika” przed zdaniem o liściach (dawniej emoji wózka na przycisku).",
    ["Łącz i Hoduj"],
  ],
  doniczka: [
    "Sowia doniczka",
    "Terakotowa doniczka z sowimi oczkami i złotym dziobkiem, z kiełkiem z dwóch listków.",
    "Na przycisku Sowiej doniczki pod planszą Łącz i Hoduj i na karcie „Pełna doniczka” w Kramie ogrodnika (dawniej emoji kiełka).",
    ["Łącz i Hoduj"],
  ],
  kompost: [
    "Kompost",
    "Drewniana skrzynka z deskami, kopczykiem ziemi i dwoma zielonymi listkami.",
    "Na przycisku „Kompost” pod planszą Łącz i Hoduj (dawniej emoji strzałek recyklingu).",
    ["Łącz i Hoduj"],
  ],
  "telefon-cichy": [
    "Telefon wyciszony — odrzuć telefon",
    "Lawendowy telefon z białym ekranem, a w rogu biały znak zakazu z różowym pierścieniem i ukośną kreską.",
    "Na czerwonym przycisku „Odrzuć” przy dolnej krawędzi ogrodu, gdy dzwoni telefon Pracu Pracu (dawniej emoji telefonu z zakazem).",
    ["Sowie Ogrody"],
  ],
  ciezarowka: [
    "Ciężarówka Amic",
    "Cysterna Amic jak w ogrodzie: czerwona kabina z szybką, biały zbiornik z czerwonymi końcami i zielonym paskiem, trzy szare koła.",
    "Na czerwonym przycisku „Przegoń 0/3”, gdy ciężarówka Amic zastawia roślinę w ogrodzie (dawniej emoji ciężarówki).",
    ["Sowie Ogrody"],
  ],
  "kozka-zlota": [
    "Złota kózka",
    "Złota główka kózki z ciemniejszymi rogami, jasnym pyszczkiem i białą iskierką obok.",
    "Na złotym, pulsującym przycisku „Złap kózkę!”, gdy złota kózka przebiega przez ogród (dawniej emoji kozy).",
    ["Sowie Ogrody"],
  ],
  kozka: [
    "Kózka — panel Sowiego Banku",
    "Biała główka kózki z przodu (jak Kózka w Sowim Butiku): beżowe rogi, kremowe uszy z różowym środkiem, różowy pyszczek i bródka.",
    "Na ekranie hasła panelu Sowiego Banku (Admin): ostatnia w rzędzie nad tytułem „Sowi Bank”, a mała — na końcu komunikatu „To nie to hasło” po złym haśle (dawniej emoji kozy).",
    ["Sowi Bank (panel)"],
  ],
  nasionko: [
    "Nasionko",
    "Brązowe nasionko z jasnym paskiem, dwoma rowkami i kiełkiem z dwóch zielonych listków.",
    "W zakładce „Prestiż” przy napisie „Nasiona:” i na przyciskach węzłów drzewka obok ceny w nasionach (dawniej emoji kasztana).",
    ["Sowie Ogrody"],
  ],
  sen: [
    "Sen — literki „z z z”",
    "Trzy literki „z” rosnące ku dołowi: mała błękitna, średnia lawendowa i duża fioletowa, z konturem.",
    "Przy Plusk-o-metrze w czasie biegu, gdy humbak odpoczywa po rejsie (dawniej emoji snu).",
    ["Sowia Ucieczka"],
  ],
};

// Opisy rysowanych ikonek osiągnięć (shared/meta/achievement-icons.js).
const ACHIEVEMENT_WHAT = Object.freeze({
  // Zadanie 6.12 (2026-12-21): rysunki 22 dawnych osiągnięć, które miały emoji.
  "pierwsze-kroki":
    "Składana mapa z trzech części (środkowa miętowa) z drzewkiem i różową przerywaną ścieżką od fioletowej kropki startu do złotej gwiazdki.",
  zbieraczka: "Duży zielony liść z żyłkami i mniejszy jasnozielony obok, nad nimi złota gwiazdka.",
  "kozia-przyjaciolka":
    "Kremowa główka kózki (jak w Sowim Butiku) w podskoku — pod nią dwa lawendowe łuki ruchu, obok różowe serduszko.",
  "mistrzyni-unikow": "Trzy błękitne podmuchy wiatru z zawijasami, złota gwiazdka i różowa iskierka.",
  "przyjaciolka-humbaka":
    "Niebieski humbak z jasnym brzuchem w prążki i różowym policzkiem, nad głową fontanna z kropelkami, obok serduszko.",
  maratonka:
    "Różowy but do biegania z kremową podeszwą, białymi sznurówkami i złotym paskiem, za nim kreski pędu, nad nim złota gwiazdka.",
  "mistrzyni-torow":
    "Lawendowa droga zwężająca się w dal z dwiema białymi przerywanymi liniami torów, na końcu meta w czarno-białą kratkę z różową flagą; z boku trawa i liść monstery, nad metą złota gwiazdka.",
  podniebna: "Lawendowe piórko unoszące się nad białą chmurką, obok złota gwiazdka.",
  ogrodniczka:
    "Terakotowa doniczka z dużą rośliną o trzech liściach, obok wbita w ziemię srebrna łopatka na drewnianym trzonku.",
  architektka:
    "Szklarnia z błękitnym szkłem w ramach, w środku zielone krzaczki i kremowe drzwiczki, nad dachem złota gwiazdka.",
  hodowczyni:
    "Podwójna spirala z różowej i miętowej nici połączonych kremowymi szczebelkami, obok listek i złota iskierka.",
  wytrwala: "Lawendowy pad do gier z kremowym krzyżykiem i czterema kolorowymi przyciskami, nad nim różowe serduszko.",
  "trojkowa-sowka": "Trzy złote gwiazdki w łuku (środkowa największa, z błyskiem) nad różową wstęgą z kropeczkami.",
  "sowie-gniazdo":
    "Wiklinowe gniazdo z kremowym jajkiem w błękitne kropki i pękniętą skorupką, z której wygląda żółte pisklątko.",
  "zielona-lapka":
    "Kiełek o dwóch liściach na kopczyku ziemi, na kopczyku zielony ślad sowiej łapki, obok złota gwiazdka.",
  "sowi-straznik":
    "Fioletowa tarcza z lawendowym środkiem i sowią twarzą (duże oczy, brewki, złoty dziobek), w rogu szare piórko gołębia.",
  "przyjaciolka-sowiogrodu":
    "Dwa domki na trawie — z przodu z czerwonym dachem i drzwiami, z tyłu z błękitnym dachem — i złota gwiazdka Rangi.",
  gorniczka: "Kilof ze srebrnym ostrzem na drewnianym trzonku i fioletowy kryształ z błyskiem.",
  "pogromczyni-ciem": "Duży złoty księżyc-rogalik, przed nim lawendowa ćma, obok kremowa iskierka i złota gwiazdka.",
  "pasterka-kozek":
    "Drewniana laska pasterska z zakrzywioną rączką, przy niej mniejsza główka kózki i różowe serduszko.",
  kolekcjonerka:
    "Złocisty amonit — spiralna skamieniała muszla z ciemną linią zwojów, prążkami i jasnym środkiem, obok złota gwiazdka.",
  prymuska: "Fioletowy biret ze złotym chwostem i guziczkiem, obok złota gwiazdka.",
  "dusza-towarzystwa": "Trzy kwiatki przyjaźni — lawendowy, błękitny i różowy — na zielonych łodyżkach z listkiem.",
  "przyjaciolka-miasteczka":
    "Domek z czerwonym dachem, okienkiem i różowym serduszkiem na drzwiach, obok różowy kwiatek.",
  "rozlozyste-drzewko":
    "Sowie Drzewko z szeroką koroną z trzech kul liści i trzema kwiatkami pąków (różowym, złotym i błękitnym), w terakotowej doniczce.",
  // Zielnik (Analiza 12, R7): otwarta księga z zasuszonym listkiem i kwiatkiem, 1–3 złote gwiazdki.
  "zielnik-30":
    "Otwarta księga-zielnik w zielonej okładce: na lewej stronie zasuszony listek, na prawej różowy kwiatek na łodyżce, różowa zakładka, nad księgą jedna złota gwiazdka.",
  "zielnik-60": "Ten sam zielnik w lawendowej okładce, z błękitnym kwiatkiem i dwiema złotymi gwiazdkami.",
  "zielnik-90":
    "Zielnik w złotej okładce, z żółtym kwiatkiem w jasnej poświacie i dwiema kropkami-świetlikami (roślina niezwykła), nad księgą trzy złote gwiazdki.",
  // Kuchnia Sowiej Farmy (Analiza 10, KU5): miedziany garnek z zupą i czapka kucharska z gwiazdką.
  kucharka:
    "Miedziany garnek z dwiema rączkami, pełen pomarańczowej zupy z kawałkami marchewki i zieleniny; nad nim trzy smużki pary, z boku drewniana chochla.",
  "szefowa-kuchni":
    "Biała czapka kucharska z trzema bufkami i lawendową opaską ze złotą gwiazdką; obok listek pietruszki.",
  // Zagroda Sowiej Farmy (Analiza 11, Z4): płotek z serduszkiem i pięcioma główkami, koszyk pełen jajek.
  "zagroda-w-komplecie":
    "Biały płotek ze sztachet na zielonej trawce, nad nim różowe serduszko, a przed płotkiem pięć okrągłych główek w kolorach roślinek-zwierzątek (biała krówka z łatką, czerwona kurka, różowy Boczkowiec, lawendowa owieczka i żółty Kaczeńczyk z dzióbkiem).",
  "sto-jajek":
    "Wiklinowy koszyk ze złotym pałąkiem, pełen jajek (dwa kremowe i jedno bladozielone kacze) z białymi błyskami; na koszyku złota gwiazdka.",
  // Pralnia Sowiej Farmy (Analiza 10, PR7): pralka z bańkami i kosz z wyprasowanym praniem pod trzema gwiazdkami.
  "pralnia-pod-babelkiem":
    "Miętowa pralka na nóżkach z różowym przyciskiem i okienkiem; w okrągłym bębnie błękitna woda z białą falką i różowa skarpetka, nad pralką trzy bańki mydlane z błyskiem.",
  "babelkowa-mistrzyni":
    "Trzy złote gwiazdki nad wiklinowym koszem, a w nim równy stosik złożonego prania (kremowe, lawendowe i miętowe) z różową kokardką na wierzchu; po bokach dwie bańki mydlane.",
  // Las za farmą Sowiej Farmy (Analiza 13, L6): koszyk z runem, śpiący chochlik pod choinką, album z ćmami.
  "lesna-zbieraczka":
    "Wiklinowy koszyk z drewnianym pałąkiem, pełen runa: czerwony grzybek w białe kropki, trzy granatowe jagody z błyskiem i miętowy listek.",
  "cisza-w-lesie":
    "Śpiący chochlik-koperta z zamkniętymi oczkami i różowymi policzkami pod miętową choinką; obok lawendowe „Zzz”, w rogu złoty księżyc.",
  "album-ciem":
    "Otwarty album w lawendowej okładce: na lewej stronie szara sylwetka ćmy (ćma jeszcze niespotkana), na prawej błękitna ćma z białym błyskiem, nad albumem złota gwiazdka.",
  // Sowie Fiolki (Analiza 16).
  "pierwsza-fiolka": "Szklana fiolka z korkiem, pełna różowej esencji, na niej małe serduszko.",
  "pelny-stojak":
    "Drewniany stojak z trzema zakorkowanymi fiolkami — malinową, żółtą i miętową — nad nim złota gwiazdka.",
  "wielkie-dzielo": "Stożkowa kolba ze złotym eliksirem i gwiazdką w środku, a nad nią łuk z trzech złotych gwiazdek.",
  "wlasna-receptura":
    "Zlewka z trzema warstwami kolorów (różowa, miętowa i fioletowa) i drewnianą łyżką, obok złota gwiazdka.",
  // Sowi Pupil (2026-12-29).
  "nowy-domownik": "Wiklinowy koszyk, znad którego zagląda główka Kózki, a obok różowe serduszko.",
  "ale-zmiana": "Żółta miarka wzrostu z podziałką, zielona strzałka w górę i złota gwiazdka.",
  "smakowanie-swiata": "Różowa miseczka z serduszkiem, a w niej sianko, marchewka i zielony listek.",
  "dzielny-pacjent": "Plaster na ukos z czerwonym serduszkiem i dwie złote gwiazdki.",
  "duma-opiekuna": "Kotylion z różowych płatków ze złotym środkiem, serduszkiem i dwiema fioletowymi wstążkami.",
  "cala-gromadka": "Główki Sówki, Kózki i Humbaczka przytulone do siebie, nad nimi serduszko.",
});

export const SECTION = {
  id: "dziupla",
  title: "Dziupla, menu i Butik",
  range: [2000, 2999],
  note: "Ekran startowy (Sowia Dziupla), menu, Sowi Butik, Sowi Bank i ikonki wspólne dla wszystkich gier.",
  groups: [
    {
      title: "Ikona aplikacji",
      items: [
        item(
          "dziupla:ikona-aplikacji",
          "Ikona SowieGry",
          "Sówka na błękitnym tle — znaczek aplikacji.",
          "Na ekranie telefonu po instalacji, na karcie przeglądarki i przy instalacji.",
          ["SowieGry (wszystkie strony)"],
          async (context, w, h) => drawSvg(context, await iconFile(), w, h),
          { size: [160, 160] },
        ),
      ],
    },
    {
      title: "Pokój Sowiej Dziupli",
      note: "Rysunki pokoju na ekranie startowym (tablica korkowa, ramka obrazka i pinezki są rysowane stylami CSS — shared/dziupla/dziupla.css).",
      items: [
        item(
          "dziupla:okno-laka",
          "Okno — Łąka",
          "Okrągłe okno z widokiem na łąkę i chmurki.",
          "Zawsze w Dziupli (ozdoba domyślna okna).",
          DZIUPLA,
          svg(windowSvg("okno:laka")),
          { size: [160, 160] },
        ),
        item(
          "dziupla:sufit-zarowka",
          "Lampa — Żarówka",
          "Lampa wisząca pod sufitem.",
          "Zawsze w Dziupli (ozdoba domyślna sufitu).",
          DZIUPLA,
          svg(ceilingSvg()),
          { size: [120, 160] },
        ),
        item(
          "dziupla:sufit-duszki",
          "Lampa — Lampka z duszkami",
          "Słoik na sznurku, a w nim cztery świecące duszki.",
          "Pod sufitem Dziupli i w Dekoratorze, gdy gracz zdobył ją w evencie „Pogotowie Duszkowe” i ją wybrał.",
          DZIUPLA,
          svg(ceilingSvg("sufit:duszki")),
          { size: [120, 160] },
        ),
        ...[
          [
            "",
            0,
            "Złota k20",
            "Złota kostka dwudziestościenna ze znakiem zapytania i błyskami, na bordowej poduszce.",
            "Na podłodze Dziupli, dopóki gracz dziś nią nie rzucił. Dostaje ją za event „Krytyczne Hu-hu” i może ją zmienić w Dekoratorze.",
          ],
          [
            ":wynik",
            20,
            "Złota k20 po rzucie",
            "Ta sama kostka z dzisiejszą liczbą, bez błysków.",
            "Na podłodze Dziupli do końca dnia, w którym gracz nią rzucił. Tu wypadło 20.",
          ],
        ].map(([koncowka, wynik, nazwa, co, kiedy]) =>
          item(
            `dziupla:zabawka-zlota-k20${koncowka}`,
            nazwa,
            co,
            kiedy,
            DZIUPLA,
            svg(toySvg("zabawka:zlota-k20", wynik)),
            { size: [150, 150] },
          ),
        ),
        item(
          "dziupla:szafa",
          "Szafa",
          "Drewniana szafa — wejście do Szafy (garderoba Sówki).",
          "Zawsze w Dziupli; stuknięcie otwiera Szafę.",
          DZIUPLA,
          svg(wardrobeSvg()),
          { size: [150, 180] },
        ),
        item(
          "dziupla:wypluffkomat",
          "Wypluffkomat",
          "Automat z Wypluffkami — wejście do Sowiego Butiku.",
          "Zawsze w Dziupli; stuknięcie otwiera Butik.",
          DZIUPLA,
          svg(vendingSvg()),
          { size: [150, 180] },
        ),
        item(
          "dziupla:poduszka",
          "Poduszka Sówki",
          "Poduszka, na której siedzi Sówka.",
          "W Dziupli (miejsce Sówki), dopóki gracz nie wybierze innej ozdoby.",
          DZIUPLA,
          svg(cushionSvg()),
          { size: [180, 120] },
        ),
        item(
          "dziupla:kapec",
          "Kapeć Kapciulhu",
          "Fioletowy kapeć z futerkiem, w którym siedzi Sówka.",
          "W Dziupli zamiast poduszki, gdy gracz wygrał dodatek do eventu „Krytyczne Hu-hu” i postawił nagrodę.",
          DZIUPLA,
          svg(cushionSvg("miejsce:kapec")),
          { size: [180, 120] },
        ),
        item(
          "dziupla:dywan",
          "Dywan — różowy",
          "Owalny różowy dywan.",
          "Zawsze w Dziupli (ozdoba domyślna dywanu).",
          DZIUPLA,
          svg(rugSvg()),
          { size: [200, 120] },
        ),
      ],
    },
    {
      title: "Półka z roślinkami — doniczki",
      note: "Roślinki z Sowich Ogrodów i Sowiej Farmy stoją na półce w tych doniczkach, narysowane tak jak w swoich grach (patrz działy tych gier).",
      items: [
        ...[
          ["doniczki:gliniane", "Doniczka gliniana", "Ozdoba domyślna doniczek."],
          ["dziupla:doniczki-zlote", "Złota doniczka", "Gdy gracz kupi „Złote doniczki” (Wypluffki)."],
        ].map(([pot, name, when]) =>
          item(
            `dziupla:${pot}`,
            name,
            `${name} z Monsterą z Sowich Ogrodów.`,
            when,
            DZIUPLA,
            (context, w, h) => {
              drawPotPlant(context, plantShapesFor(context), "ogrody:monstera", {
                x: w / 2,
                bottom: h - 8,
                scale: 1.3,
                pot,
              });
            },
            { size: [160, 160] },
          ),
        ),
        ...Object.entries(CHAINS)
          .filter(([, chain]) => (chain.levels?.length || 0) > 1)
          .map(([id, chain]) =>
            item(
              `dziupla:polka-lacz-${id}`,
              `Roślinka z Łącz i Hoduj: ${chain.name}`,
              `Prosta roślinka z liści w kolorze rośliny „${chain.name}” (najwyższe poziomy: złoty, błękitny albo tęczowy kwiatek).`,
              "Gdy gracz postawi roślinkę z Łącz i Hoduj na półce w Dziupli.",
              DZIUPLA,
              (context, w, h) => {
                drawPotPlant(context, plantShapesFor(context), `lacz:${id}:4`, { x: w / 2, bottom: h - 8, scale: 1.3 });
              },
              { size: [160, 160] },
            ),
          ),
        ...[
          ["trojki:truskawka", "Truskawka"],
          ["trojki:storczyk", "Sowi storczyk"],
        ].map(([id, name]) =>
          item(
            `dziupla:polka-${id.replace(":", "-")}`,
            `Roślinka z Sowich Trójek: ${name}`,
            "Prosta roślinka z liści z kwiatkiem.",
            "Gdy gracz postawi roślinkę z Sowich Trójek na półce w Dziupli.",
            DZIUPLA,
            (context, w, h) => {
              drawPotPlant(context, plantShapesFor(context), id, { x: w / 2, bottom: h - 8, scale: 1.3 });
            },
            { size: [160, 160] },
          ),
        ),
      ],
    },
    {
      title: "Karty gier (tablica w Dziupli i menu)",
      note: "Ruchome obrazki na kartach gier — podgląd w jednej chwili animacji.",
      items: CARD_GAMES.map(([id, name]) =>
        item(
          `dziupla:karta-${id}`,
          `Karta: ${name}`,
          WYGLAD_KARTY[id] || `Mała scenka gry „${name}” z Sówką.`,
          id === "fiolki"
            ? "Na tablicy z grami w Sowiej Dziupli i w menu — dopiero gdy gracz zdobędzie grę w evencie Sowa Alchemik. W wersji demo od razu."
            : "Na tablicy z grami w Sowiej Dziupli i w menu (karta gry, animacja w pętli).",
          ["Sowia Dziupla i menu"],
          async (context, w, h) => {
            const atlas = await worldAtlas();
            drawCardArt(
              context,
              atlas,
              id,
              1.0,
              w,
              h,
              createArtState(() => 0.5),
            );
          },
          { size: [300, 160] },
        ),
      ),
    },
    {
      title: "Plansza o Sowiej Farmie (wersja demo)",
      note: "Prawdziwe zrzuty z gry — robi je scripts/farma-zrzuty-demo.cjs.",
      items: ZRZUTY_FARMY.map(([plik, nazwa, co]) =>
        item(
          `dziupla:demo-farma-${plik}`,
          `Zrzut z Farmy: ${nazwa}`,
          co,
          "W wersji demo (demo.html) na planszy „Jest też Sowia Farma!” pod kartami gier; po stuknięciu w dużym oknie.",
          ["wersja demo"],
          async (context, w, h) => {
            const image = new Image();
            image.src = new URL(`../../assets/demo/farma-${plik}.webp`, import.meta.url).href;
            await image.decode();
            context.drawImage(image, 0, 0, w, h);
          },
          { size: [180, 320] },
        ),
      ),
    },
    {
      title: "Wypluffki i Sowi Bank",
      items: [
        item(
          "dziupla:wypluffka",
          "Wypluffka",
          "Puchata kulka w kolorze kakao z mlekiem, z błyskiem i złotą gwiazdką.",
          "Przy każdej cenie i saldzie Wypluffków (Dziupla, Butik, Doładuj, panel Sowiego Banku), a od 2026-12-21 także w rzędzie nad tytułem ekranu hasła panelu Sowiego Banku.",
          ["Sowia Dziupla", "Sowi Butik", "Sowi Bank (panel)"],
          svg(WYPLUFFKA_SVG),
          { size: [120, 120] },
        ),
        ...Object.entries(VIP_ICONS).map(([id, text]) =>
          item(
            `dziupla:vip-${id}`,
            `Sowi Klub: ${{ plotka: "Płotka", sledz: "Śledź", delfin: "Delfin", humbak: "Humbak" }[id]}`,
            "Znaczek poziomu Sowiego Klubu (im więcej wydanych Wypluffków, tym większa ryba).",
            "W Sowim Butiku przy poziomie klubu gracza.",
            ["Sowi Butik"],
            svg(text),
            { size: [120, 120] },
          ),
        ),
        ...Object.entries(NAV_ICONS).map(([id, text]) =>
          item(
            `dziupla:nav-${id}`,
            id === "brush" ? "Pędzel (Dekorator)" : "Więcej",
            id === "brush" ? "Pędzel — wejście do Dekoratora Dziupli." : "Trzy kropki — więcej opcji.",
            "Przyciski na dolnym pasku Sowiej Dziupli.",
            DZIUPLA,
            svg(text, { color: "#3b2f4a" }),
            { size: [110, 110] },
          ),
        ),
      ],
    },
    {
      title: "Sowi Butik — rzeczy",
      note: "Ikonki rzeczy w Sowim Butiku, Szafie i Dekoratorze.",
      items: SHOP_ICON_IDS.map((id) => {
        const [name, what] = shopLabel(id);
        return item(
          `dziupla:butik:${id}`,
          name,
          what,
          "Na kafelku rzeczy w Sowim Butiku (i w Szafie albo Dekoratorze, gdy dotyczy).",
          ["Sowi Butik"],
          svg(shopIcon(id)),
          { size: [130, 130] },
        );
      }),
    },
    {
      title: "Sowi Butik — ikonki interfejsu",
      items: UI_ICON_IDS.map((id) => {
        const [name, what] = UI_NAMES[id] || [id, "Ikonka Butiku."];
        return item(
          `dziupla:butik-ui:${id}`,
          name,
          what,
          `W Sowim Butiku, Dekoratorze i na ekranie „Doładuj Wypluffki”.${UI_WHERE[id] ? ` ${UI_WHERE[id]}` : ""}`,
          ["Sowi Butik", "Sowia Dziupla"],
          svg(uiIcon(id)),
          { size: [120, 120] },
        );
      }),
    },
    {
      title: "Skórki Sówki (za Wypluffki)",
      note:
        "Sówka przekolorowana skórką z Sowiego Butiku (Mityczny Puch codziennie ma inne kolory); Duszek (od 2026-12-13) — " +
        "Sówka w prześcieradle z dziurami na oczy i skrzydła.",
      items: [
        ...CATALOG.filter((entry) => entry.kind === "skorka").map((entry) =>
          item(
            `dziupla:skorka:${entry.id.split(":")[1]}`,
            `Skórka: ${entry.label}`,
            entry.text,
            entry.event
              ? `Gdy gracz zdobędzie tę skórkę w Sowim Evencie i ją założy — Sówka nosi ${STROJ_EVENTU[entry.event]} we wszystkich grach.`
              : entry.pattern === "duszek"
                ? "Gdy gracz kupi i założy tę skórkę — Sówka nosi prześcieradło we wszystkich grach (oczy patrzą przez dziury, skrzydła wychodzą przez szczeliny, spod brzegu widać paluszki)."
                : "Gdy gracz kupi i założy tę skórkę — Sówka ma te kolory we wszystkich grach.",
            ["Sowi Butik", "wszystkie gry z Sówką"],
            async (context, w, h) => {
              const atlas = await atlasOf(`skorka:${entry.id}`, SPRITES, skinTransform(entry, "2026-12-07"));
              drawSprite(context, atlas, "sowa-stoi", w, h);
            },
            { size: [160, 160] },
          ),
        ),
        item(
          "dziupla:skorka:duszek:kafelek",
          "Kafelek skórki „Duszek”",
          "Mały duszek: Sówka w prześcieradle z fałdami i falistym brzegiem, ciemnymi dziurami na oczy, skrzydłami wystającymi przez rozcięcia po bokach i paluszkami spod brzegu.",
          "Na kafelku skórki „Duszek” w Sowim Butiku i w Szafie (skórki z samymi kolorami mają tam główkę sowy w swoich barwach).",
          ["Sowi Butik", "Sowia Dziupla"],
          svg(ghostSwatch("atlas")),
          { size: [120, 120] },
        ),
        ...[
          [
            "noir",
            "Sowa Noir",
            "Szara główka sowy w kapeluszu ze wstążką, z postawionym kołnierzem prochowca.",
            noirSwatch,
          ],
          ["alchemik", "Sowa Alchemik", "Fioletowa główka sowy z goglami na czole.", alchemikSwatch],
          [
            "czarodziej",
            "Sowa Czarodziej",
            "Brązowa główka sowy w okrągłych okularach, szaliku i czapce z gwiazdką.",
            czarodziejSwatch,
          ],
          [
            "cyberpunk",
            "Sowa Cyberpunk",
            "Fioletowa główka sowy w świecących goglach, z różowo-miętową czupryną.",
            cyberpunkSwatch,
          ],
          [
            "postapo",
            "Sowa Postapo",
            "Piaskowa główka sowy z brązową czupryną, plastrem i czerwoną chustą w kropki.",
            postapoSwatch,
          ],
          [
            "sowiedzmin",
            "Sowiedźmin",
            "Biała główka sowy z kitką, plasterkiem i dwiema rękojeściami mieczy za plecami.",
            sowiedzminSwatch,
          ],
          [
            "duszkolap",
            "Sowa Duszkołap",
            "Błękitna główka sowy w czołówce, z rurą i turkusowym odkurzaczem za plecami.",
            duszkolapSwatch,
          ],
          [
            "zombie",
            "Sowa Zombie",
            "Zielonkawa, niewyspana główka sowy z kiełkiem, opaską do spania i plastrem.",
            zombieSwatch,
          ],
          [
            "mistrz",
            "Sowa Mistrz Gry",
            "Różowa główka sowy w bordowym kapturze ze złotą lamówką, z ołówkiem za uchem i małą k20 pod dziobem.",
            mistrzSwatch,
          ],
        ].map(([id, nazwa, co, kafelek]) =>
          item(
            `dziupla:skorka:${id}:kafelek`,
            `Kafelek stroju „${nazwa}”`,
            co,
            `W Szafie i w Sowim Butiku, gdy gracz ma strój „${nazwa}” z Sowiego Eventu.`,
            ["Sowi Butik", "Sowia Dziupla"],
            svg(kafelek("atlas")),
            { size: [120, 120] },
          ),
        ),
      ],
    },
    {
      title: "Ikonki interfejsu gier",
      note: "Proste ikonki w kolorze tekstu (przyciski w grach i w menu).",
      items: Object.entries(ICONS).map(([id, text]) =>
        item(
          `dziupla:ikonka:${id}`,
          `Ikonka: ${ICON_NAMES[id] || id}`,
          `Ikonka przycisku „${ICON_NAMES[id] || id}”.`,
          "Na przyciskach w grach (pasek, pauza, wyniki) i w menu.",
          ["wszystkie gry", "menu"],
          svg(text, { color: "#3b2f4a", pad: 22 }),
          { size: [110, 110] },
        ),
      ),
    },
    {
      title: "Ikonki Sowiego Świata (zamiast emoji)",
      note: "Rysowane ikonki z shared/ui/world-icons.js (zadanie 6.12, od 2026-12-21) — w miejscach, gdzie dawniej było emoji.",
      // Tylko ikonki z opisem w WORLD_NAMES — nowa ikonka trafia tu razem z numerem ID w osobnym, ostatnim commicie.
      items: WORLD_ICON_IDS.filter((id) => WORLD_NAMES[id]).map((id) => {
        const [name, what, where, games] = WORLD_NAMES[id];
        return item(`dziupla:swiat:${id}`, name, what, where, games, svg(worldIcon(id)), { size: [120, 120] });
      }),
    },
    {
      title: "Osiągnięcia Sowiej Akademii — ikonki",
      note: "Rysowane ikonki osiągnięć (od przyjaźni w Sowiej Farmie, 2026-12-08); od 2026-12-21 (zadanie 6.12) także 22 dawne, które miały emoji. Cztery ostatnie są z Sowich Fiolek.",
      // Tylko ikonki z opisem w atlasie — nowa ikonka trafia tu razem z numerem ID w osobnym, ostatnim commicie
      // (zasada 13 z docs/Documentation.md: atlas uzupełniany po wypchnięciu zmiany).
      items: ACHIEVEMENT_ICON_IDS.filter((id) => ACHIEVEMENT_WHAT[id]).map((id) => {
        const achievement = ACHIEVEMENTS.find((entry) => entry.id === id);
        return item(
          `dziupla:osiagniecie:${id}`,
          `Osiągnięcie: ${achievement.label}`,
          ACHIEVEMENT_WHAT[id],
          `Przy nazwie osiągnięcia na liście „Osiągnięcia” (menu → zakładka „Sowa”). Cel: ${achievement.text}`,
          ["Sowia Akademia", ...(ACHIEVEMENT_GAMES[id] || ["Sowia Farma"])],
          svg(ACHIEVEMENT_ICONS[id], { pad: 12 }),
          { size: [110, 110] },
        );
      }),
    },
  ],
};
