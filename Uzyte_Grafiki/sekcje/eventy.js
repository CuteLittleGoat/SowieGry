// Atlas grafik — dział „Sowie Eventy” (SowieEventy/). „Kto liże cukierki?”: znajdźka z gier, Sowa Noir w oknie Dziupli,
// sceny rozmów, podejrzani, dowody i pieczątka. „Eliksir Dobrego Hu-hu”: fiolka, kociołek, Sowa Alchemik w oknie, sceny,
// pięć esencji i pieczątka. „Listy z Wysokiej Dziupli”: koperta, skrzynka, Sowa Czarodziej w oknie, sceny, adresaci na
// znaczkach, dziewiąty list i obrazki zaklęć. „Bunt Tostera 3000”: znaczek z grzanką, winda, Sowa Cyberpunk w oknie,
// sceny, obrazki zadań, prezes i przyciski hasła (walka w Neonowie jest w dziale wypraw Sowiej Farmy). „Ostatnia czysta
// skarpetka”: skrzynka, wanna, Sowa Postapo w oknie, sceny, zapasy, pranie i skarpetki (klasa Sowa z Pustkowia jest
// w działach wypraw Sowiej Farmy). „Sowiedźmin i Potwór z Grządek”: amulet, portal i Sowiedźmin na farmie i w oknie,
// ekwipunek, eliksiry i ślady, potwory z Księgi, nocna zasadzka, wyrok i sceny (strach „Leszy” jest w dziale „Sowia
// Farma — elementy farmy”). Stroje-nagrody są w dziale „Dziupla, menu i Butik”, w grupie skórek, a fiolki z finału
// Alchemika w dziale „Sowie Fiolki”. Następny event dostaje tu własne grupy.
import { ALCHEMIK, FIOLKA_SVG, KOCIOLEK_SVG } from "../../SowieEventy/alchemik/event.js";
import * as alchemik from "../../SowieEventy/alchemik/grafiki.js";
import { CYBERPUNK, GRZANKA_SVG, WINDA_SVG } from "../../SowieEventy/cyberpunk/event.js";
import * as cyberpunk from "../../SowieEventy/cyberpunk/grafiki.js";
import { SKRZYNKA, obrazekGry } from "../../SowieEventy/czarodziej/adresaci.js";
import { CZARODZIEJ, KOPERTA_SVG } from "../../SowieEventy/czarodziej/event.js";
import * as czarodziej from "../../SowieEventy/czarodziej/grafiki.js";
import { LUPA_SVG, NOIR } from "../../SowieEventy/noir/event.js";
import { FABULA } from "../../SowieEventy/noir/fabula.js";
import { DOWODY, PODEJRZANI, oknoGoscia, pieczatka, portret, scena } from "../../SowieEventy/noir/grafiki.js";
import { POSTAPO, SKRZYNKA_SVG, WANNA_SVG } from "../../SowieEventy/postapo/event.js";
import * as postapo from "../../SowieEventy/postapo/grafiki.js";
import { UBRANIA, skarpetka } from "../../SowieEventy/postapo/ubrania.js";
import { scenaPrania } from "../../SowieEventy/postapo/wanna.js";
import { AMULET_SVG, SOWIEDZMIN } from "../../SowieEventy/sowiedzmin/event.js";
import { FABULA as FABULA_SOWIEDZMINA } from "../../SowieEventy/sowiedzmin/fabula.js";
import * as sowiedzmin from "../../SowieEventy/sowiedzmin/grafiki.js";
import { LESZY_SVG, RZECZY, WIR_SVG } from "../../SowieEventy/sowiedzmin/rzeczy.js";
import { drawSvg, fill, item } from "../kit.js";

const DZIUPLA = ["Sowia Dziupla"];
const TECZKA = "#dcd9e1";
const GRY = {
  runner: "Sowia Ucieczka",
  sowa3: "Sowie Tory",
  jumper: "Sowa w Chmurach",
  ogrody: "Sowie Ogrody",
  szklarnia: "Łącz i Hoduj",
  trojki: "Sowie Trójki",
  farma: "Sowia Farma",
};
const GRY_LISTOW = { ...GRY, pupil: "Sowi Pupil" };

let czcionka = null;
// Napisy w rysunku: obrazek SVG nie widzi czcionek strony, więc Fredoka trafia do jego środka.
async function zCzcionka(svg) {
  czcionka ??= fetch(new URL("../../assets/fonts/fredoka-700.woff2", import.meta.url))
    .then((odpowiedz) => odpowiedz.arrayBuffer())
    .then((plik) => btoa(Array.from(new Uint8Array(plik), (bajt) => String.fromCharCode(bajt)).join("")));
  const zrodlo = `url(data:font/woff2;base64,${await czcionka}) format("woff2")`;
  return svg.replace(
    /<svg[^>]*>/,
    (znacznik) => `${znacznik}<style>@font-face{font-family:Fredoka;font-weight:700;src:${zrodlo}}</style>`,
  );
}

const rysunek =
  (svg, tlo = TECZKA, pad = 14) =>
  async (context, w, h) => {
    fill(context, w, h, tlo);
    const tekst = typeof svg === "function" ? svg() : svg;
    await drawSvg(context, tekst.includes("<text") ? await zCzcionka(tekst) : tekst, w, h, { pad });
  };

const GRY_SOWIEDZMINA = { farma: "Sowia Farma", fiolki: "Sowie Fiolki" };
const SCENY_SOWIEDZMIN = [
  [
    "portal",
    "Portal: hik!",
    "Na farmie wisi fioletowy portal. Obok stoi zdziwiony Sowiedźmin z garnkiem na głowie i skrzydłem w górze.",
    "Pierwsza rozmowa z Sowiedźminem i początek powtórki eventu.",
  ],
  [
    "garnek",
    "Portal: garnek na głowie",
    "Poważny Sowiedźmin z garnkiem na głowie, a obok portal i zgubiony but.",
    "Rozmowa o zleceniu, gdy Sowiedźmin się przedstawia i prosi o pomoc.",
  ],
  [
    "zguby",
    "Portal: lista zgub",
    "Sowiedźmin i wielki biały dymek, a w nim dwa miecze, księga, konik na biegunach i trzy eliksiry.",
    "Rozmowa o zleceniu, gdy Sowiedźmin wylicza, co zgubił.",
  ],
  [
    "grzadki",
    "Portal: oblizane grządki",
    "Zdziwiony Sowiedźmin pokazuje cztery mokre, błyszczące sałaty z listkami uczesanymi na bok.",
    "Na Farmie, na początku śledztwa.",
  ],
  [
    "amulet",
    "Portal: amulet",
    "Sowiedźmin pokazuje wielki srebrny amulet z głową sowy i żółtymi oczami.",
    "Na Farmie, gdy Sowiedźmin pożycza amulet, i przed nocną zasadzką.",
  ],
  [
    "przylapana",
    "Noc na farmie: przyłapana",
    "Noc. W świetle latarki stoi czarno-biała Koza Kamerdyner i liże sałatę. Obok zdziwiony Sowiedźmin.",
    "Po zasadzce na Farmie i podczas wyroku w Dziupli.",
  ],
  [
    "film",
    "Noc na farmie: z innego filmu",
    "Kolorowy Leszy patrzy na czarno-białą Kozę Kamerdynera w świetle latarki.",
    "Ostatnia rozmowa, zaraz po wyroku.",
  ],
  [
    "tort",
    "Noc na farmie: tort",
    "Uśmiechnięty Sowiedźmin kroi srebrnym mieczem tort marchewkowy.",
    "Ostatnia rozmowa.",
  ],
  [
    "leszy",
    "Noc na farmie: Leszy macha",
    "Leszy — drzewko z czaszką jelenia i porożem — macha łapą. Wokół świetliki.",
    "Ostatnia rozmowa, gdy Leszy szuka nowego zajęcia.",
  ],
  [
    "telegram",
    "Farma: telegram",
    "Sowiedźmin trzyma telegram: „Zawsze winny jest kamerdyner. Nawet za drugim razem”.",
    "Ostatnia rozmowa.",
  ],
  [
    "grzadka",
    "Farma: własna grządka",
    "Szczęśliwa, czarno-biała Koza Kamerdyner na swojej grządce z sałatą i tabliczką „K.K. Do lizania”.",
    "Ostatnia rozmowa.",
  ],
  [
    "nagroda",
    "Farma: nagroda",
    "Uśmiechnięty Sowiedźmin i machający Leszy obok grządki.",
    "Koniec ostatniej rozmowy (nagrodą są strój i strach na wróble).",
  ],
];
const GDZIE_RZECZ = {
  ekw: "Leży w świecie Farmy, dopóki gracz jej nie podniesie. Potem na liście zadań i przy boku Sowiedźmina.",
  dach: "Stoi na dachu Kuźni w Sowiogrodzie (Sówka zdejmuje go dotknięciem). Potem na liście zadań.",
  fiolki: "Na karcie „Zlecenie Sowiedźmina” w Sowich Fiolkach i na liście zadań.",
  slad: "Na mapie Farmy, a po zbadaniu na liście zadań i w Księdze Potworów.",
  trop: "Pięć takich odcisków prowadzi przez farmę, jeden za drugim. Po zbadaniu na liście zadań.",
  zas: "Na liście zadań, po nocnej zasadzce.",
};
const RZECZ_SOWIEDZMINA = {
  stalowy: ["Szary miecz z brązową rękojeścią. Obok kromka chleba.", "ekw"],
  ksiega: ["Bordowa księga z zielonym potworkiem na okładce i zakładką.", "ekw"],
  srebrny: ["Jasny, lśniący miecz z niebieską rękojeścią.", "ekw"],
  konik: ["Brązowy konik na biegunach z siodłem.", "dach"],
  wzrok: ["Okrągła fiolka ze złotym eliksirem i okiem na etykiecie. Korek to główka sowy.", "fiolki"],
  krok: ["Okrągła fiolka z błękitnym eliksirem i skarpetką na etykiecie. Korek to główka sowy.", "fiolki"],
  czujka: ["Okrągła fiolka z fioletowym eliksirem i księżycem na etykiecie. Korek to główka sowy.", "fiolki"],
  raciczka: ["Odcisk raciczki w ziemi.", "slad"],
  lisc: ["Zielony, mokry liść z kroplami.", "slad"],
  swiadek: ["Biały dymek z czerwonym wykrzyknikiem.", "slad"],
  serwetka: ["Biała serwetka z czerwonym brzegiem, złożona w łabędzia.", "slad"],
  trop: ["Dwa odciski raciczek, jeden za drugim.", "trop"],
  sloik: ["Pusty słoik po cukierkach z żółtą zakrętką i napisem „K.K.”.", "slad"],
  zasadzka: ["Czerwona latarka z żółtym światłem.", "zas"],
};
const POTWOR = {
  utopiec: "Turkusowy potworek w żółtych kaloszach stoi w kałuży. Na głowie ma liść lilii.",
  kikimora:
    "Fioletowa, trochę krab, trochę pająk: szczypce, cienkie nogi, chustka w kropki i kłębek włóczki. Uśmiecha się.",
  poludnica: "Południca w żółtej sukni i wielkim słomkowym kapeluszu. Nad nią świeci słońce.",
  bies: "Fioletowy, kudłaty stworek z zakręconymi rogami i ogonem.",
  leszy: "Drzewko z czaszką jelenia, porożem i rumieńcami. Macha gałązką.",
  strzyga: "Niebieska sowa ze spiczastymi uszkami i uśmiechem pełnym zębów. Trzyma szczoteczkę do zębów.",
};
const NOCNY = {
  jez: ["Jeż z jabłkiem", "Jeż z czerwonym jabłkiem na kolcach."],
  dzik: ["Dzik w szlafmycy", "Zaspany dzik w niebieskiej szlafmycy w gwiazdki."],
  leszy: ["Leszy na nocnej zmianie", "Machający Leszy z porożem."],
  koza: [
    "Przyłapana Koza Kamerdyner",
    "Czarno-biała koza w smokingu liże sałatę. Jako jedyna w tym evencie nie ma kolorów.",
  ],
};
const WYROK = {
  wieza: ["Do wieży!", "Szara wieża z czerwoną chorągiewką i kratą w oknie."],
  zakaz: ["Zakaz sałaty!", "Przekreślona na czerwono główka sałaty."],
  grzadka: ["Własna grządka!", "Grządka z dwiema sałatami i tabliczką „K.K. Do lizania”."],
};
const PUSTKOWIE = "#c98050";
const SCENY_POSTAPO = [
  [
    "pustkowie",
    "Pustkowie: po wszystkim",
    "Pomarańczowe pustkowie. Groźna Sowa Postapo w kurtce bez rękawa, kaktus ze skarpetką i drogowskaz „Pranie”.",
    "Pierwsza rozmowa z Sową Postapo.",
  ],
  [
    "pralka",
    "Pustkowie: ostatnia pralka",
    "Zdziwiona Sowa Postapo obok wielkiej białej pralki ustawionej na „MAX”. W bębnie kręcą się skarpetki.",
    "Rozmowa o zleceniu, gdy Sowa Postapo opowiada, co się stało, i początek powtórki eventu.",
  ],
  [
    "wichura",
    "Pustkowie: wichura",
    "Wiatr niesie przez pustkowie trzy skrzynki z zapasami i kolorowe skarpetki.",
    "Rozmowa o zleceniu, gdy Sowa Postapo mówi, skąd wezmą się skrzynki.",
  ],
  [
    "wanna",
    "Pustkowie: wanna na kółkach",
    "Uśmiechnięta Sowa Postapo pokazuje wannę na kółkach pełną piany.",
    "Koniec rozmowy o zleceniu.",
  ],
  [
    "skarpetki",
    "Pustkowie: kosz skarpetek",
    "Zdziwiona Sowa Postapo patrzy na wielki kosz pełen kolorowych skarpetek. Niebo jest już błękitne.",
    "Ekran przed parowaniem skarpetek.",
  ],
  [
    "rekaw",
    "Pustkowie: to nie skarpetka",
    "Zdziwiona Sowa Postapo i oderwany skórzany rękaw z guzikiem w białym świetle.",
    "Ostatnia rozmowa, zaraz po sparowaniu skarpetek.",
  ],
  [
    "noga",
    "Pustkowie: rękaw na nodze",
    "Groźna Sowa Postapo wyciąga do przodu nogę w skórzanym rękawie.",
    "Ostatnia rozmowa.",
  ],
  [
    "prezent",
    "Pustkowie: prezent",
    "Na czerwonym kocu leży skórzana kurtka bez rękawa, a nad nią strzelba na skarpetki.",
    "Koniec ostatniej rozmowy (prezentem są strój i nowa postać na wyprawy).",
  ],
];
const ZAPAS = {
  groszek: "Szara puszka z zieloną etykietą w groszki.",
  papier: "Rolka białego papieru.",
  kalosz: "Jeden czerwony kalosz z białym paskiem.",
  ogorki: "Słoik ogórków z czerwoną nakrętką.",
  radio: "Zielone radio z korbką i antenką.",
  mapa: "Rozłożona stara mapa z kreskowaną drogą i czerwonym krzyżykiem.",
};
const UBRANIE = {
  koszula: ["Biała koszula", "Biała koszula z krótkim rękawem, z długopisami w kieszonce."],
  szalik: ["Bardzo długi szalik", "Żółto-pomarańczowy szalik w paski, z frędzlami. Powiewa."],
  kalesony: ["Kalesony w serduszka", "Jasne kalesony w czerwone serduszka."],
  kombinezon: ["Kombinezon ochronny", "Żółty kombinezon z kapturem z szybką, paskiem i znaczkiem na piersi."],
  peleryna: ["Peleryna bohatera", "Czerwona peleryna z marchewką w złotym kółku."],
  rekaw: ["Rękaw", "Oderwany skórzany rękaw z guzikiem."],
};
const SKARPETKA = [
  ["paski", "Skarpetka w paski", "Biała skarpetka w błękitne paski."],
  ["kropki", "Skarpetka w kropki", "Różowa skarpetka w białe kropki."],
  ["gwiazdki", "Skarpetka w gwiazdki", "Granatowa skarpetka w żółte gwiazdki."],
  ["kratka", "Skarpetka w kratkę", "Zielona skarpetka w jasną kratkę."],
  ["serduszka", "Skarpetka w serduszka", "Kremowa skarpetka w czerwone serduszka."],
  ["rekaw", "Skarpetka bez pary", "Długa, ciemna, skórzana skarpetka z guzikiem — to naprawdę rękaw kurtki."],
];
const naSiatce = (tresc, w, h) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${tresc}</svg>`;
const NOC_NEONOWA = "#5a4a9c";
const SCENY_CYBERPUNKA = [
  [
    "pobudka",
    "Neonowo: czwarta rano",
    "Nocne miasto z wieżowcami. Zaspana Sowa Cyberpunk i trzęsący się różowy budzik.",
    "Pierwsza rozmowa z Sową Cyberpunk (i początek powtórki eventu).",
  ],
  [
    "toster",
    "Neonowo: nowy prezes",
    "Sowa Cyberpunk pokazuje toster w krawacie, który stoi na różowym podeście w świetle reflektora.",
    "Rozmowa o zleceniu, gdy Sowa Cyberpunk opowiada, kto rządzi miastem.",
  ],
  [
    "przemowa",
    "Neonowo: przemowa Prezesa Tostera",
    "Zły toster krzyczy, dookoła latają grzanki, a po bokach stoją dwa budziki.",
    "Rozmowa o zleceniu i ekran przed wpisaniem hasła.",
  ],
  [
    "winda",
    "Neonowo: winda",
    "Sowa Cyberpunk pokazuje świecącą windę ze strzałką w dół.",
    "Koniec rozmowy o zleceniu.",
  ],
  [
    "odlaczony",
    "Neonowo: toster odłączony",
    "Smutny toster bez krawata, z łezką. Wtyczka leży na chodniku.",
    "Ostatnia rozmowa, po wpisaniu trzech haseł.",
  ],
  [
    "spokoj",
    "Neonowo: dziewiąta rano",
    "Jasne miasto w słońcu. Uśmiechnięta Sowa Cyberpunk obok śpiącego budzika.",
    "Ostatnia rozmowa.",
  ],
  [
    "prezent",
    "Neonowo: prezent",
    "Sowa Cyberpunk pokazuje świecące pudełko z drugą kurtką i czupryną.",
    "Koniec ostatniej rozmowy (prezentem jest strój).",
  ],
];
const ZADANIE_NEONOWA = {
  reklamy: "latający ekranik ze znakiem „%”",
  ciasteczka: "smutne ciastko z czekoladą i czerwonym krzyżykiem",
  odkurzacze: "okrągły odkurzacz ze skarpetką",
  drony: "dron z paczką",
  toster: "toster w krawacie",
};
const MINA_PREZESA = [
  ["zly", "zły", "Srebrny toster ze zmarszczonymi brwiami i otwartą buzią.", "Gdy czeka na hasło."],
  ["dumny", "dumny", "Ten sam toster z zadowoloną miną.", "Gdy gracz się pomyli i między hasłami."],
  ["smutny", "smutny", "Ten sam toster z łezką.", "Po trzecim, dobrym haśle."],
];
const PRZYCISK_HASLA = [
  ["grzanka", "Grzanka", "#ffe066"],
  ["serduszko", "Serduszko", "#ff7cc4"],
  ["piorun", "Piorun", "#7cb8ff"],
  ["gwiazdka", "Gwiazdka", "#6fe8a4"],
];

const DOWOD = {
  papierek: "Biały papierek po krówce z odciskiem raciczki.",
  dziki: "Dymek z dziczym ryjkiem.",
  rekawiczka: "Biała rękawiczka ze szklistą plamą lukru.",
  siersc: "Biały, skłębiony puch.",
  mlask: "Dymek z otwartą buzią i wystawionym językiem.",
  truskawka: "Szara truskawka z jasnym, mokrym śladem po języku.",
  paragon: "Karteczka z ząbkami na dole, rysunkiem lizaka i podpisem „K.K.”.",
};

const SCENY = [
  [
    "zlecenie",
    "Scena: zlecenie",
    "Gabinet z deszczem za żaluzją. Sowa Noir za biurkiem, na nim lampa i miska mokrych cukierków.",
    "W Teczce sprawy, gdy Sowa Noir opowiada, co się stało (przed „Przyjmuję sprawę”).",
  ],
  [
    "przylapana",
    "Scena: przyłapana Koza Kamerdyner",
    "Reflektor świeci na Kozę Kamerdynera z lizakiem przy języku. Obok zdziwiona Sowa Noir.",
    "Finał sprawy, zaraz po wskazaniu Kozy Kamerdynera.",
  ],
  [
    "werdykt",
    "Scena: werdykt",
    "Sowa Noir w świetle lampy, Koza Kamerdyner stoi obok z cukiernicą.",
    "Finał sprawy, druga plansza.",
  ],
  [
    "zgoda",
    "Scena: zgoda",
    "Koza Kamerdyner trzyma słoik z podpisem „K.K.”, a Sowa Noir się uśmiecha.",
    "Finał sprawy, ostatnia plansza (przed „Zamknij sprawę”).",
  ],
];

const PODEJRZANY = {
  dzik: "Dzik w szarościach, z ryjkiem i kiełkami.",
  dymek: "Szara chmurka z buzią i napisem „Pracu!”.",
  kamerdyner: "Biała koza z muszką, w jednej rękawiczce, z cukiernicą na tacy. To ona liże cukierki.",
};

// Eliksir Dobrego Hu-hu (Sowa Alchemik).
const PRACOWNIA = "#efe3f5";
const ESENCJA = {
  zielona: ["Zielona esencja we fiolce.", "zbierania warzyw i owoców"],
  rozowa: ["Różowa esencja we fiolce.", "zbierania kwiatów"],
  bursztynowa: ["Bursztynowa esencja we fiolce.", "szukania skarbów w Lesie"],
  granatowa: ["Granatowa esencja we fiolce.", "przespanych nocy"],
  zlota: ["Złota esencja we fiolce.", "sprzedawania plonów"],
};
const SCENY_ALCHEMIKA = [
  [
    "kichniecie",
    "Scena: a-psik!",
    "Pracownia z półkami. Sowa Alchemik kicha, a obok wybucha kłąb kolorowego dymu.",
    "Początek rozmowy, także po powrocie Sowy Alchemik w kolejnej edycji.",
  ],
  [
    "sciana",
    "Scena: kolorowa ściana",
    "Zdziwiona Sowa Alchemik, ściana w kolorowych plamach i stojak z pięcioma pustymi fiolkami.",
    "Rozmowa w Dziupli, druga plansza.",
  ],
  [
    "kozka",
    "Scena: kózka i fiołki",
    "Zdziwiona Sowa Alchemik patrzy na kózkę, która zamiast fiolek trzyma w pyszczku fiołki.",
    "Rozmowa w Dziupli, trzecia plansza.",
  ],
  [
    "farma",
    "Scena: na Farmie",
    "Sowa Alchemik na farmie z fiolką napełnioną do połowy. Nad roślinami unoszą się kolorowe kropelki.",
    "Rozmowa w Dziupli, ostatnia plansza (przed „Pomogę!”).",
  ],
  [
    "gotowe",
    "Scena: eliksir gotowy",
    "Zadowolona Sowa Alchemik ze skrzydłami w górze, obok pełny stojak i złote gwiazdki.",
    "Finał, zaraz po ułożeniu fiolek.",
  ],
  [
    "prezent",
    "Scena: prezent",
    "Sowa Alchemik podaje stojak z pełnymi fiolkami, za nią dymi kociołek.",
    "Finał, druga plansza (przed nagrodą).",
  ],
];

// Listy z Wysokiej Dziupli (Sowa Czarodziej).
const NOC = "#4a5596";
const PERGAMIN = "#f7e6c4";
// Kto na znaczku i co widać w samej grze (bez znaczka).
const ADRESAT = {
  dymek: ["Biały dymek w czerwonej ramce, z uśmiechniętą buzią.", "lata nad trasą, bez znaczka"],
  dzik: ["Głowa brązowego dzika z ryjkiem i kiełkami.", "czeka na torze, bez znaczka"],
  chmurka: ["Jasna chmurka z buzią i kroplami deszczu.", "wisi nad gałązką, bez znaczka"],
  kozka: ["Złota kózka z długimi rogami i bródką.", "zamiast niej widać kopertę przy pyszczku złotej kózki"],
  sasiadki: ["Trzy sowy wyglądające zza ceglanego muru.", "zamiast nich widać kopertę na kartach zamówień"],
  myszka: ["Myszka z niebieskim kafelkiem na głowie.", "wygląda spod kafelka, bez znaczka"],
  roman: ["Mały niebieski humbak z fontanną wody.", "zamiast niego stoi niebieska skrzynka na listy"],
  babcia: ["Szara sowa w różowym szaliku, z zielonym kłębkiem wełny.", "nie widać rysunku, tylko napis"],
};
const SCENY_CZARODZIEJA = [
  [
    "torba",
    "Scena: torba z listami",
    "Sowa Czarodziej na parapecie nocą, obok wielka torba pełna listów.",
    "Początek rozmowy, także po powrocie Sowy Czarodziej w kolejnej edycji.",
  ],
  [
    "miotla",
    "Scena: miotła odlatuje",
    "Miotła z zadowoloną miną ucieka w noc, a Sowa Czarodziej patrzy za nią zdziwiona.",
    "Rozmowa w Dziupli, druga plansza.",
  ],
  [
    "zamek",
    "Scena: Szkoła Magii Wysoka Dziupla",
    "Fioletowy zamek w kształcie sowy, z oknami zamiast oczu.",
    "Rozmowa w Dziupli, trzecia plansza.",
  ],
  [
    "listy",
    "Scena: osiem listów",
    "Zadowolona Sowa Czarodziej, a dookoła niej krążą koperty.",
    "Rozmowa w Dziupli, ostatnia plansza (przed „Rozniosę listy!”).",
  ],
  [
    "zaproszenie",
    "Scena: zaproszenie do szkoły",
    "Rozwinięty pergamin „Droga Sówko!” z czerwoną pieczęcią.",
    "Finał, zaraz po trzecim zaklęciu.",
  ],
  [
    "powrotMiotly",
    "Scena: miotła wróciła",
    "Miotła w słomkowym kapeluszu trzyma pocztówkę znad morza, obok zdziwiona Sowa Czarodziej.",
    "Finał, druga plansza.",
  ],
  [
    "prezent",
    "Scena: szkolny strój",
    "Na różowej poduszce leżą szalik, okulary i czapka. Obok zadowolona Sowa Czarodziej.",
    "Finał, ostatnia plansza (przed nagrodą).",
  ],
];
const KOPERTY = [
  ["Zwykła koperta z pieczęcią, bez adresu.", "Na początku finału, przed pierwszym zaklęciem."],
  ["Ta sama koperta świeci na złoto.", "Po pierwszym zaklęciu, „Świeć-hu!”."],
  ["Na kopercie widać napis „Do: Sówki”.", "Po drugim zaklęciu, „Pokaż-hu!”."],
  ["Pieczęć jest pęknięta, a koperta otwarta.", "Po trzecim zaklęciu, „Otwórz-hu!”."],
];
const ZAKLECIE = {
  swiec: ["Świeć-hu!", "Złota gwiazda."],
  pokaz: ["Pokaż-hu!", "Otwarte oko."],
  otworz: ["Otwórz-hu!", "Głowa sowy."],
};
const naNiebo = (wnetrze) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${wnetrze}</svg>`;

export const SECTION = {
  id: "eventy",
  title: "Sowie Eventy",
  range: [18000, 18499],
  note: "Rysunki eventów: „Kto liże cukierki?” (Sowa Noir), „Eliksir Dobrego Hu-hu” (Sowa Alchemik), „Listy z Wysokiej Dziupli” (Sowa Czarodziej), „Bunt Tostera 3000” (Sowa Cyberpunk), „Ostatnia czysta skarpetka” (Sowa Postapo) i „Sowiedźmin i Potwór z Grządek” (Sowiedźmin). Stroje z nagród są w dziale „Dziupla, menu i Butik”: Sowa Noir — numer 2233, Sowa Alchemik — numer 2234, Sowa Czarodziej — numer 2249, Sowa Cyberpunk — numer 2251, Sowa Postapo — numer 2252, Sowiedźmin — numer 2255. Gra z nagrody ma własny dział „Sowie Fiolki”.",
  groups: [
    {
      title: "Kto liże cukierki? — w grach i w oknie Dziupli",
      items: [
        item(
          "event:noir:lupa",
          "Wskazówka! (lupa)",
          "Lupa w złotej obwódce z wykrzyknikiem. W grach świeci na złoto.",
          "Znajdźka w każdej grze, dopóki gracz nie ma jej wskazówki. Także na kartach gier w Dziupli i na karcie sprawy.",
          ["Sowia Dziupla", ...Object.values(GRY)],
          rysunek(LUPA_SVG, "#cfe6dd", 28),
        ),
        item(
          "event:noir:okno",
          "Sowa Noir w oknie",
          "Okrągłe okno w nocy: księżyc, deszcz, żaluzja i Sowa Noir na parapecie.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(oknoGoscia, "#f6e3c5"),
        ),
        item(
          "event:noir:portret",
          "Sowa Noir uśmiechnięta",
          "Szara Sowa Noir w kapeluszu i prochowcu, z zamkniętymi oczami.",
          "W Teczce po rozwiązaniu sprawy, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => portret("zadowolona")),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:noir:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Rozwiązane”" : "Pieczątka „Rozwiązane ×2”",
            ile === 1
              ? "Lekko przekrzywiony napis w złotej ramce."
              : "Ta sama pieczątka z liczbą rozwiązanych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze Teczki, gdy gracz rozwiązał sprawę."
              : "Gdy właściciel powtórzył event i gracz rozwiązał sprawę jeszcze raz.",
            DZIUPLA,
            rysunek(() => pieczatka(ile)),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Kto liże cukierki? — sceny rozmów",
      items: SCENY.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:noir:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => scena(id), TECZKA, 8),
          {
            size: [336, 184],
          },
        ),
      ),
    },
    {
      title: "Kto liże cukierki? — podejrzani",
      items: FABULA.podejrzani.map(({ id, nazwa }) =>
        item(
          `event:noir:podejrzany:${id}`,
          nazwa,
          PODEJRZANY[id],
          "W Teczce, gdy gracz ma wszystkie wskazówki i wskazuje winnego.",
          DZIUPLA,
          rysunek(PODEJRZANI[id]),
        ),
      ),
    },
    {
      title: "Kto liże cukierki? — dowody w Teczce",
      items: NOIR.wskazowki.map(({ id, gra, tytul }) =>
        item(
          `event:noir:dowod:${id}`,
          tytul,
          DOWOD[id],
          `W Teczce sprawy, gdy gracz znajdzie wskazówkę w grze ${GRY[gra]}.`,
          DZIUPLA,
          rysunek(DOWODY[id], TECZKA, 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Eliksir Dobrego Hu-hu — w Dziupli i na Farmie",
      items: [
        item(
          "event:alchemik:fiolka",
          "Esencja (fiolka)",
          "Mała, przechylona fiolka w złotej obwódce, z zieloną i różową esencją.",
          "Na karcie Sowiej Farmy i na karcie eventu w Dziupli oraz w napisach na Farmie, gdy fiolka jest w połowie albo gotowa.",
          ["Sowia Dziupla", "Sowia Farma"],
          rysunek(FIOLKA_SVG, PRACOWNIA, 28),
        ),
        item(
          "event:alchemik:kociolek",
          "Kociołek Sowy Alchemik",
          "Kociołek z bulgoczącym, kolorowym eliksirem.",
          "Stoi w Sowiogrodzie, dopóki gracz zbiera esencje. Po podejściu pokazuje, ile jeszcze brakuje.",
          ["Sowia Farma"],
          rysunek(KOCIOLEK_SVG, "#cfe6dd", 20),
        ),
        item(
          "event:alchemik:okno",
          "Sowa Alchemik w oknie",
          "Okrągłe okno o zmierzchu: gwiazdki, kolorowe kłęby dymu i Sowa Alchemik na parapecie.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(alchemik.oknoGoscia, "#f6e3c5"),
        ),
        item(
          "event:alchemik:portret",
          "Sowa Alchemik uśmiechnięta",
          "Sowa Alchemik z goglami na czole i w pelerynie, z zamkniętymi oczami.",
          "W Księdze receptur po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => alchemik.portret("zadowolona"), PRACOWNIA),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:alchemik:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Eliksir gotowy”" : "Pieczątka „Eliksir gotowy ×2”",
            ile === 1
              ? "Zielona, lekko przekrzywiona etykieta z białym szwem."
              : "Ta sama etykieta z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze Księgi receptur, gdy gracz uwarzył eliksir."
              : "Gdy właściciel powtórzył event i gracz uwarzył eliksir jeszcze raz.",
            DZIUPLA,
            rysunek(() => alchemik.pieczatka(ile), PRACOWNIA),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Eliksir Dobrego Hu-hu — sceny rozmów",
      items: SCENY_ALCHEMIKA.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:alchemik:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => alchemik.scena(id), PRACOWNIA, 8),
          { size: [336, 184] },
        ),
      ),
    },
    {
      title: "Eliksir Dobrego Hu-hu — esencje",
      note: "Fiolka napełnia się razem z postępem zadania. Tu są pełne.",
      items: ALCHEMIK.wskazowki.map(({ id, tytul }) =>
        item(
          `event:alchemik:esencja:${id}`,
          tytul,
          ESENCJA[id][0],
          `W Księdze receptur i w oknie kociołka na Farmie. Rośnie od ${ESENCJA[id][1]}.`,
          ["Sowia Dziupla", "Sowia Farma"],
          rysunek(() => alchemik.DOWODY[id](1), PRACOWNIA, 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Listy z Wysokiej Dziupli — w grach i w Dziupli",
      items: [
        item(
          "event:czarodziej:koperta",
          "Koperta z pieczęcią",
          "Kremowa koperta z czerwoną pieczęcią, w złotej obwódce.",
          "W Sowich Ogrodach przy złotej kózce i w Łącz i Hoduj na kartach zamówień, gdy ktoś czeka tam na list. Także na kartach gier i na karcie eventu w Dziupli.",
          ["Sowia Dziupla", "Sowie Ogrody", "Łącz i Hoduj"],
          rysunek(KOPERTA_SVG, "#cfe6dd", 28),
        ),
        item(
          "event:czarodziej:skrzynka",
          "Skrzynka na listy Wujka Romana",
          "Niebieska skrzynka z ogonem humbaka i chorągiewką, w środku koperta.",
          "Stoi w Sowiogrodzie po dwóch przespanych nocach, dopóki gracz nie wrzuci listu.",
          ["Sowia Farma"],
          rysunek(() => obrazekGry(SKRZYNKA), "#cfe6dd", 20),
        ),
        item(
          "event:czarodziej:okno",
          "Sowa Czarodziej w oknie",
          "Okrągłe okno w nocy: księżyc, zamek w oddali, latające listy i Sowa Czarodziej z torbą na parapecie.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(czarodziej.oknoGoscia, "#f6e3c5"),
        ),
        item(
          "event:czarodziej:portret",
          "Sowa Czarodziej uśmiechnięta",
          "Brązowa sowa w spiczastej czapce, okrągłych okularach, szaliku i granatowej szacie, z zamkniętymi oczami.",
          "W torbie z listami po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => czarodziej.portret("zadowolona"), PERGAMIN),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:czarodziej:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Listy doręczone”" : "Pieczątka „Listy doręczone ×2”",
            ile === 1
              ? "Lekko przekrzywiona, bordowa pieczątka pocztowa."
              : "Ta sama pieczątka z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze torby z listami, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz rozniósł listy jeszcze raz.",
            DZIUPLA,
            rysunek(() => czarodziej.pieczatka(ile), PERGAMIN),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Listy z Wysokiej Dziupli — adresaci na znaczkach",
      note: "Ten sam rysunek postaci jest w grze i na znaczku w torbie. Zmiana jednego zmienia oba.",
      items: CZARODZIEJ.wskazowki.map(({ id, gra, tytul }) =>
        item(
          `event:czarodziej:adresat:${id}`,
          tytul,
          `Znaczek pocztowy: ${ADRESAT[id][0].charAt(0).toLowerCase()}${ADRESAT[id][0].slice(1)}`,
          `Znaczek jest w torbie z listami w Dziupli. W grze ${GRY_LISTOW[gra]} ${ADRESAT[id][1]}.`,
          ["Sowia Dziupla", ...(["dymek", "dzik", "chmurka", "myszka"].includes(id) ? [GRY_LISTOW[gra]] : [])],
          rysunek(czarodziej.DOWODY[id], PERGAMIN, 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Listy z Wysokiej Dziupli — sceny rozmów",
      items: SCENY_CZARODZIEJA.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:czarodziej:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => czarodziej.scena(id), PERGAMIN, 8),
          { size: [336, 184] },
        ),
      ),
    },
    {
      title: "Listy z Wysokiej Dziupli — finał z zaklęciami",
      items: [
        ...KOPERTY.map(([co, kiedy], etap) =>
          item(
            `event:czarodziej:list:${etap}`,
            etap ? `Dziewiąty list po ${etap}. zaklęciu` : "Dziewiąty list",
            co,
            kiedy,
            DZIUPLA,
            rysunek(() => czarodziej.koperta(etap), NOC),
            { size: [190, 150] },
          ),
        ),
        item(
          "event:czarodziej:rozdzka",
          "Różdżka",
          "Drewniana różdżka z iskrą na czubku.",
          "Jest pod palcem gracza, gdy rysuje zaklęcie na niebie.",
          DZIUPLA,
          rysunek(czarodziej.rozdzka, NOC),
          { size: [140, 140] },
        ),
        ...Object.entries(ZAKLECIE).map(([id, [nazwa, co]]) =>
          item(
            `event:czarodziej:zaklecie:${id}`,
            `Zaklęcie „${nazwa}”`,
            co,
            "Na nocnym niebie, gdy gracz połączy wszystkie gwiazdki tego zaklęcia.",
            DZIUPLA,
            rysunek(() => naNiebo(czarodziej.OBRAZY[id]), NOC),
            { size: [140, 140] },
          ),
        ),
      ],
    },
    {
      title: "Bunt Tostera 3000 — w grze i w Dziupli",
      note: "Miasto Neonowo, jego mieszkańcy i Prezes Toster na wyprawie są w dziale „Sowia Farma — wyprawy”.",
      items: [
        item(
          "event:cyberpunk:znaczek",
          "Znaczek z grzanką",
          "Uśmiechnięta grzanka w okrągłym, różowym neonie.",
          "Na karcie eventu i na karcie Sowiej Farmy w Dziupli.",
          DZIUPLA,
          rysunek(GRZANKA_SVG, "#e4defb", 28),
        ),
        item(
          "event:cyberpunk:winda",
          "Winda do Neonowa",
          "Fioletowa winda z miętowymi drzwiami i różową strzałką w dół.",
          "Stoi na ulicy w Sowiogrodzie, dopóki trwa event. Sówka zjeżdża nią na wyprawę do Neonowa.",
          ["Sowia Farma"],
          rysunek(WINDA_SVG, "#cfe6dd", 20),
        ),
        item(
          "event:cyberpunk:okno",
          "Sowa Cyberpunk w oknie",
          "Okrągłe okno w różowej, neonowej ramie: nocne miasto, szyld z grzanką i Sowa Cyberpunk na parapecie.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony. Szyld i rama migają.",
          DZIUPLA,
          rysunek(cyberpunk.oknoGoscia, "#f6e3c5"),
        ),
        item(
          "event:cyberpunk:portret",
          "Sowa Cyberpunk uśmiechnięta",
          "Fioletowa sowa ze świecącymi goglami, różowo-miętową czupryną i grzanką na brzuszku. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => cyberpunk.portret("zadowolona"), "#f6f2ff"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:cyberpunk:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Toster odłączony”" : "Pieczątka „Toster odłączony ×2”",
            ile === 1
              ? "Lekko przekrzywiony, różowo-miętowy neon."
              : "Ten sam neon z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => cyberpunk.pieczatka(ile), NOC_NEONOWA),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Bunt Tostera 3000 — zadania",
      note: "Kółko świeci coraz dalej razem z postępem zadania. Tu zadania są skończone.",
      items: CYBERPUNK.wskazowki.map(({ id, tytul }) =>
        item(
          `event:cyberpunk:zadanie:${id}`,
          tytul,
          `Ciemne kółko w neonowej obwódce, a w nim ${ZADANIE_NEONOWA[id]}.`,
          "Na liście zadań w Dziupli i w oknie windy na Farmie.",
          ["Sowia Dziupla", "Sowia Farma"],
          rysunek(() => cyberpunk.DOWODY[id](1), "#e4defb", 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Bunt Tostera 3000 — sceny rozmów",
      items: SCENY_CYBERPUNKA.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:cyberpunk:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => cyberpunk.scena(id), NOC_NEONOWA, 8),
          { size: [336, 184] },
        ),
      ),
    },
    {
      title: "Bunt Tostera 3000 — finał z hasłem",
      items: [
        ...MINA_PREZESA.map(([mina, slowo, co, kiedy]) =>
          item(
            `event:cyberpunk:prezes:${mina}`,
            `Prezes Toster — ${slowo}`,
            co,
            `Nad wyświetlaczem z hasłem. ${kiedy}`,
            DZIUPLA,
            rysunek(() => cyberpunk.prezes(mina), NOC_NEONOWA),
            { size: [190, 150] },
          ),
        ),
        ...PRZYCISK_HASLA.map(([id, nazwa, kolor], index) =>
          item(
            `event:cyberpunk:haslo:${id}`,
            `Przycisk hasła: ${nazwa.toLowerCase()}`,
            `${nazwa} na kolorowym przycisku.`,
            "W finale: przyciski migają po kolei, a gracz powtarza tę kolejność.",
            DZIUPLA,
            rysunek(() => cyberpunk.znak(index), kolor, 24),
            { size: [120, 120] },
          ),
        ),
      ],
    },
    {
      title: "Ostatnia czysta skarpetka — w grze i w Dziupli",
      note: "Nową postać na wyprawy, Sowę z Pustkowia, pokazują działy „Sowia Farma — stroje i rzeczy wypraw” i „Sowia Farma — wyprawy”.",
      items: [
        item(
          "event:postapo:skrzynka",
          "Skrzynka z zapasami",
          "Drewniana skrzynka z czerwonym serduszkiem. Wystają z niej zielony tobołek i różowe mydło z bańką.",
          "Leży na farmie, w Sowiogrodzie i w Lesie — Sówka podnosi ją dotknięciem. Też na karcie eventu w Dziupli.",
          ["Sowia Dziupla", "Sowia Farma"],
          rysunek(SKRZYNKA_SVG, "#cdeab0", 28),
        ),
        item(
          "event:postapo:wanna",
          "Wanna na kółkach",
          "Biała wanna pełna piany, na dwóch kółkach, z rurą wydechową jak w ciężarówce.",
          "Stoi na ulicy w Sowiogrodzie, dopóki trwa event. Gracz pierze w niej ubrania.",
          ["Sowia Farma"],
          rysunek(WANNA_SVG, "#cfe6dd", 20),
        ),
        item(
          "event:postapo:okno",
          "Sowa Postapo w oknie",
          "Okrągłe okno w ramie z blachy i desek: pomarańczowe pustkowie i Sowa Postapo na parapecie.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(postapo.oknoGoscia, "#f6e3c5"),
        ),
        item(
          "event:postapo:portret",
          "Sowa Postapo uśmiechnięta",
          "Brązowa sowa z potarganym czubkiem i plastrem, w skórzanej kurtce bez jednego rękawa i z czerwoną chustą. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => postapo.portret("zadowolona"), "#fff6e3"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:postapo:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Wszystko czyste”" : "Pieczątka „Wszystko czyste ×2”",
            ile === 1
              ? "Lekko przekrzywiony kawałek kartonu z czerwonym szwem."
              : "Ten sam karton z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => postapo.pieczatka(ile), PUSTKOWIE),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Ostatnia czysta skarpetka — zapasy i pranie",
      items: [
        ...POSTAPO.wskazowki
          .filter(({ pranie }) => !pranie)
          .map(({ id, tytul }) =>
            item(
              `event:postapo:zapas:${id}`,
              tytul,
              `${ZAPAS[id]} Stoi na drewnianej półce.`,
              "Na liście zadań w Dziupli, gdy gracz znajdzie skrzynkę z tą rzeczą.",
              DZIUPLA,
              rysunek(postapo.DOWODY[id], "#f6e3c5", 20),
              { size: [140, 140] },
            ),
          ),
        item(
          "event:postapo:zapas:pranie",
          "Wielkie pranie",
          "Dwa sznurki na błękitnym tle, a na nich sześć małych ubrań.",
          "Na liście zadań w Dziupli. Ubrań na sznurku przybywa z każdym praniem.",
          DZIUPLA,
          rysunek(() => postapo.DOWODY.pranie(1), "#f6e3c5", 20),
          { size: [140, 140] },
        ),
        item(
          "event:postapo:brudne",
          "Brudne ubranie w wannie",
          "Ubranie całe w błocie i plamach, wystaje z wanny z pianą. Nie widać, co to jest.",
          "W oknie wanny na Farmie, zanim gracz zetrze plamy palcem.",
          ["Sowia Farma"],
          rysunek(() => scenaPrania(UBRANIA[0], { id: "atlas-bloto" }), "#fff6e3", 8),
          { size: [240, 210] },
        ),
        ...UBRANIA.map((ubranie) =>
          item(
            `event:postapo:ubranie:${ubranie.id}`,
            UBRANIE[ubranie.id][0],
            UBRANIE[ubranie.id][1],
            "W oknie wanny na Farmie po wypraniu, a potem na sznurku.",
            ["Sowia Farma"],
            rysunek(() => naSiatce(ubranie.rysunek, 120, 110), "#c8ecff", 16),
            { size: [150, 140] },
          ),
        ),
      ],
    },
    {
      title: "Ostatnia czysta skarpetka — sceny rozmów",
      items: SCENY_POSTAPO.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:postapo:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => postapo.scena(id), PUSTKOWIE, 8),
          { size: [336, 184] },
        ),
      ),
    },
    {
      title: "Ostatnia czysta skarpetka — finał ze skarpetkami",
      items: SKARPETKA.map(([id, nazwa, co]) =>
        item(
          `event:postapo:skarpetka:${id}`,
          nazwa,
          co,
          id === "rekaw"
            ? "W finale: zostaje w koszu, gdy wszystkie pary są już gotowe."
            : "W finale: po dwie takie same leżą w koszu, a gracz łączy je w pary.",
          DZIUPLA,
          rysunek(() => naSiatce(skarpetka(id), 64, 64), "#fff6e3", 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Sowiedźmin i Potwór z Grządek — w grze i w Dziupli",
      note: "Strach na wróble „Leszy” (nagroda) jest w dziale „Sowia Farma — elementy farmy”, w grupie „Urządzenia”.",
      items: [
        item(
          "event:sowiedzmin:amulet",
          "Amulet z głową sowy",
          "Srebrna głowa sowy z żółtymi oczami na złotym łańcuszku.",
          "Na karcie eventu w Dziupli, na karcie zlecenia w Sowich Fiolkach i w rogu ekranu Farmy, gdy gracz szuka śladów. Drży, gdy ślad jest blisko.",
          ["Sowia Dziupla", "Sowia Farma", "Sowie Fiolki"],
          rysunek(AMULET_SVG, "#d9d2ff", 28),
        ),
        item(
          "event:sowiedzmin:portal",
          "Portal",
          "Fioletowo-niebieski wir z jasnym środkiem. Kręci się i czka.",
          "Wisi na farmie od drugiego dnia gry, dopóki trwa event. Stuknięcie otwiera rozmowę z Sowiedźminem.",
          ["Sowia Farma"],
          rysunek(WIR_SVG, "#cdeab0", 20),
        ),
        item(
          "event:sowiedzmin:przy-portalu",
          "Sowiedźmin przy portalu",
          "Biała sowa z kitką i plasterkiem, w kubraczku z ćwiekami, z amuletem. Na głowie ma garnek.",
          "Stoi przy portalu na farmie. Garnek znika po pierwszej znalezionej rzeczy, a miecze wracają na plecy, gdy gracz je znajdzie.",
          ["Sowia Farma"],
          rysunek(() => sowiedzmin.przyPortalu(), "#cdeab0", 14),
        ),
        ...[
          ["garnek", "Garnek z portalu", "Stalowy garnek z uchem."],
          ["but", "But z portalu", "Jeden brązowy but."],
          [
            "gosc",
            "Sowiedźmin z portalu",
            "Zdziwiony Sowiedźmin z rozłożonymi skrzydłami, jeszcze bez garnka i mieczy.",
          ],
        ].map(([id, nazwa, co]) =>
          item(
            `event:sowiedzmin:wypada:${id}`,
            nazwa,
            co,
            "W pierwszej scenie na farmie: portal czka i wypluwa po kolei garnek, but i Sowiedźmina.",
            ["Sowia Farma"],
            rysunek(sowiedzmin.WYPADA[id], "#cdeab0", 18),
            { size: [140, 140] },
          ),
        ),
        item(
          "event:sowiedzmin:przy-plocie",
          "Leszy przy płocie",
          "Drzewko z czaszką jelenia, porożem i listkami. Macha łapą.",
          "Na farmie, na końcu tropu z raciczek.",
          ["Sowia Farma"],
          rysunek(LESZY_SVG, "#cdeab0", 14),
        ),
        item(
          "event:sowiedzmin:salata",
          "Skrzynka z sałatą",
          "Główki sałaty w drewnianej skrzynce.",
          "Stoi obok portalu na farmie, gdy trwa śledztwo.",
          ["Sowia Farma"],
          rysunek(RZECZY.salata, "#cdeab0", 24),
        ),
        item(
          "event:sowiedzmin:okno",
          "Sowiedźmin w oknie",
          "Okrągłe okno z widokiem na farmę i portal, a na parapecie Sowiedźmin.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony. Sowiedźmin ma tyle ekwipunku, ile gracz już znalazł.",
          DZIUPLA,
          rysunek(() => sowiedzmin.oknoGoscia(), "#f6e3c5"),
        ),
        item(
          "event:sowiedzmin:portret",
          "Sowiedźmin uśmiechnięty",
          "Biała sowa z kitką, w kubraczku z ćwiekami, z amuletem i dwoma mieczami. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => sowiedzmin.portret("zadowolona"), "#fff6e3"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:sowiedzmin:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Hu. Rozwiązane”" : "Pieczątka „Hu. Rozwiązane ×2”",
            ile === 1
              ? "Bordowy lak z głową sowy i wstążka z napisem."
              : "Ten sam lak ze wstążką i liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => sowiedzmin.pieczatka(ile), "#6b5aa8"),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Sowiedźmin i Potwór z Grządek — ekwipunek, eliksiry i ślady",
      items: SOWIEDZMIN.wskazowki.map(({ id, gra, tytul }) =>
        item(
          `event:sowiedzmin:rzecz:${id}`,
          tytul,
          RZECZ_SOWIEDZMINA[id][0],
          GDZIE_RZECZ[RZECZ_SOWIEDZMINA[id][1]],
          ["Sowia Dziupla", GRY_SOWIEDZMINA[gra]],
          rysunek(sowiedzmin.DOWODY[id], "#fff6e3", 20),
          { size: [140, 140] },
        ),
      ),
    },
    {
      title: "Sowiedźmin i Potwór z Grządek — potwory, zasadzka i wyrok",
      items: [
        ...Object.entries(FABULA_SOWIEDZMINA.ksiega.potwory).map(([, { id, nazwa }]) =>
          item(
            `event:sowiedzmin:potwor:${id}`,
            `Potwór z Księgi: ${nazwa}`,
            POTWOR[id],
            "W Księdze Potworów na Farmie. Gracz skreśla go właściwym śladem.",
            ["Sowia Farma"],
            rysunek(sowiedzmin.POTWORY[id], "#f3e2bd", 12),
            { size: [160, 160] },
          ),
        ),
        ...Object.entries(sowiedzmin.NOCNI).map(([id, svg]) =>
          item(
            `event:sowiedzmin:nocny:${id}`,
            NOCNY[id][0],
            NOCNY[id][1],
            "W nocnej zasadzce na Farmie: w ciemności widać tylko oczy, a latarka pokazuje resztę.",
            ["Sowia Farma"],
            rysunek(svg, "#5b559a", 12),
            { size: [160, 160] },
          ),
        ),
        ...Object.entries(sowiedzmin.WYROKI).map(([id, svg]) =>
          item(
            `event:sowiedzmin:wyrok:${id}`,
            WYROK[id][0],
            WYROK[id][1],
            "W finale, gdy gracz wybiera, co zrobić z Kozą Kamerdynerem.",
            DZIUPLA,
            rysunek(svg, "#e3f2d4", 16),
            { size: [140, 140] },
          ),
        ),
      ],
    },
    {
      title: "Sowiedźmin i Potwór z Grządek — sceny rozmów",
      items: SCENY_SOWIEDZMIN.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:sowiedzmin:scena:${id}`,
          nazwa,
          co,
          kiedy,
          kiedy.includes("Farmie") ? ["Sowia Farma", "Sowia Dziupla"] : DZIUPLA,
          rysunek(() => sowiedzmin.scena(id), "#6b5aa8", 8),
          { size: [336, 184] },
        ),
      ),
    },
  ],
};
