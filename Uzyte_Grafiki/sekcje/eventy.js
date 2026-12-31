// Atlas grafik — dział „Sowie Eventy” (SowieEventy/). „Kto liże cukierki?”: znajdźka z gier, Sowa Noir w oknie Dziupli,
// sceny rozmów, podejrzani, dowody i pieczątka. „Eliksir Dobrego Hu-hu”: fiolka, kociołek, Sowa Alchemik w oknie, sceny,
// pięć esencji i pieczątka. „Listy z Wysokiej Dziupli”: koperta, skrzynka, Sowa Czarodziej w oknie, sceny, adresaci na
// znaczkach, dziewiąty list i obrazki zaklęć. „Bunt Tostera 3000”: znaczek z grzanką, winda, Sowa Cyberpunk w oknie,
// sceny, obrazki zadań, prezes i przyciski hasła (walka w Neonowie jest w dziale wypraw Sowiej Farmy). „Ostatnia czysta
// skarpetka”: skrzynka, wanna, Sowa Postapo w oknie, sceny, zapasy, pranie i skarpetki (klasa Sowa z Pustkowia jest
// w działach wypraw Sowiej Farmy). „Sowiedźmin i Potwór z Grządek”: amulet, portal i Sowiedźmin na farmie i w oknie,
// ekwipunek, eliksiry i ślady, potwory z Księgi, nocna zasadzka, wyrok i sceny (strach „Leszy” jest w dziale „Sowia
// Farma — elementy farmy”). „Pogotowie Duszkowe”: słoik, osiem duszków, Buurmistrz, strych, Sowa Duszkołap i sceny
// (Lampka z duszkami jest w dziale „Dziupla, menu i Butik”). „Noc Żywych Warzyw”: namiot, warzywa, nocne pole, badania,
// lekarze, Koza Kamerdyner (także w domu na farmie), umowa i sceny. „Krytyczne Hu-hu”: podręczniki i kostki, stół,
// bohaterowie, sceny czterech przygód i Kalendarz (Złota k20 jest w dziale „Dziupla, menu i Butik”). Stroje-nagrody są
// w dziale „Dziupla, menu i Butik”, w grupie skórek, a fiolki z finału Alchemika w dziale „Sowie Fiolki”. Dodatek do
// „Krytycznego Hu-hu” i następne eventy są w dziale „Sowie Eventy — część druga” (eventy-dalej.js).
import { ALCHEMIK, FIOLKA_SVG, KOCIOLEK_SVG } from "../../SowieEventy/alchemik/event.js";
import * as alchemik from "../../SowieEventy/alchemik/grafiki.js";
import { CYBERPUNK, GRZANKA_SVG, WINDA_SVG } from "../../SowieEventy/cyberpunk/event.js";
import * as cyberpunk from "../../SowieEventy/cyberpunk/grafiki.js";
import { SKRZYNKA, obrazekGry } from "../../SowieEventy/czarodziej/adresaci.js";
import { CZARODZIEJ, KOPERTA_SVG } from "../../SowieEventy/czarodziej/event.js";
import * as czarodziej from "../../SowieEventy/czarodziej/grafiki.js";
import { BUULECZKI, BUURMISTRZ, KALOSZ, obrazekDuszka } from "../../SowieEventy/duszki/duchy.js";
import { DUSZKI, SLOIK_SVG } from "../../SowieEventy/duszki/event.js";
import * as duszki from "../../SowieEventy/duszki/grafiki.js";
import { glowaKozy } from "../../SowieEventy/silnik/kamerdyner.js";
import { KOSTKA_SVG, MISTRZ } from "../../SowieEventy/mistrz/event.js";
import * as mistrz from "../../SowieEventy/mistrz/grafiki.js";
import { rysunekKostki } from "../../SowieEventy/mistrz/kostki.js";
import { JEZOR_LIZE, MISTRZ_GRY, oczyLizace } from "../../SowieEventy/mistrz/koza.js";
import { PRZYGODY } from "../../SowieEventy/mistrz/przygody.js";
import { obrazekRzeczy } from "../../SowieEventy/mistrz/rzeczy.js";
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
import { MARCHEWKA_SVG, ZOMBIE } from "../../SowieEventy/zombie/event.js";
import * as zombie from "../../SowieEventy/zombie/grafiki.js";
import { LEKARZE } from "../../SowieEventy/zombie/lekarze.js";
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

export const rysunek =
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

// ---------- „Pogotowie Duszkowe” ----------

const DUSZEK = {
  budzik: "Żółty budzik-duszek z dwoma dzwonkami. Na tarczy zawsze ma piątą rano.",
  busola: "Miętowy duszek z kompasem na brzuszku i czapką przewodnika. Oczy patrzą w inną stronę niż strzałka.",
  burza: "Mała fioletowa chmurka ze skrzywioną miną, błyskawicą i kroplami deszczu.",
  burak: "Bordowy duszek-burak z zielonymi listkami i ogonkiem.",
  bukiet: "Różowy duszek z czerwonym nosem i wiankiem kwiatków na głowie. Chce mu się kichać.",
  buleczki: "Trzy małe duszki-bułeczki obok siebie: kajzerka, grahamka i bagietka.",
  buty: "Biały duszek śmieje się w parze czerwonych kaloszy.",
  buziak: "Różowy duszek z serduszkami i ustami złożonymi do buziaka.",
};
const BULECZKA = {
  kajzerka: ["Kajzerka", "Okrągła, złota bułeczka-duszek z oczkami."],
  grahamka: ["Grahamka", "Szeroka, ciemniejsza bułeczka-duszek z poważną miną."],
  bagietka: ["Bagietka", "Wysoka, wąska bułeczka-duszek ze zdziwioną buzią."],
};
const SCENY_DUSZKOW = [
  [
    "drzwi",
    "Duszkołap w progu",
    "Sowa Duszkołap w otwartych nocnych drzwiach, obok odkurzacz babci i walizka z naszywką.",
    "Pierwsza rozmowa o zgłoszeniu i początek powtórki eventu.",
  ],
  [
    "strych",
    "Oczy na strychu",
    "Ciemny strych, zgaszona lampka i osiem par oczu. Napis „buu… kto tu?”.",
    "Pierwsza rozmowa, gdy Sowa Duszkołap opowiada o lampce.",
  ],
  [
    "ucieczka",
    "Duszki uciekają",
    "Noc. Z okienka strychu wylatują jeden za drugim kolorowe duszki.",
    "Pierwsza rozmowa, gdy duszki rozlatują się po grach.",
  ],
  [
    "sprzet",
    "Odkurzacz babci",
    "Turkusowy odkurzacz w kwiatki w świetle, obok dumna Sowa Duszkołap i plakat z zakazem.",
    "Pierwsza rozmowa, gdy Sowa Duszkołap pokazuje sprzęt.",
  ],
  [
    "cien",
    "Cień w cylindrze",
    "Wielki ciemny cień w cylindrze i zdziwiona Sowa Duszkołap. Napis „tup, tup”.",
    "Rozmowa po złapaniu wszystkich duszków, przed ostatnimi łowami.",
  ],
  [
    "burmistrz",
    "Buurmistrz na strychu",
    "Duży, biały duch w cylindrze, z monoklem, szarfą i kluczem na łańcuchu. Obok zdziwiona Sowa Duszkołap i pieczątka.",
    "W finale, zaraz po złapaniu Buurmistrza.",
  ],
  [
    "lampka",
    "Lampka z duszkami",
    "Wielki słoik z ośmioma duszkami świeci pod sufitem. Pod nim cieszą się Buurmistrz i Sowa Duszkołap.",
    "W finale, gdy duszki zostają nową lampką.",
  ],
  [
    "prezent",
    "Kombinezon na wieszaku",
    "Uśmiechnięta Sowa Duszkołap pokazuje kombinezon z naszywką na wieszaku. Obok Buuziak.",
    "Na końcu finału, przy odbiorze stroju.",
  ],
];

// ---------- „Noc Żywych Warzyw” ----------

const NA_FARMIE = ["Sowia Farma"];
const WARZYWO = {
  marchewka: ["Marchewka", "Marchewka"],
  ziemniak: ["Ziemniak", "Ziemniak"],
  groszek: ["Groszek", "Zielony groszek"],
  cebula: ["Cebula", "Cebula"],
  kalafior: ["Kalafior", "Kalafior"],
  dynia: ["Wielka Dynia", "Duża dynia"],
};
const STAN_WARZYWA = {
  zombie: [
    "zaspany zombiak",
    "w wyblakłym kolorze. Plaster na głowie, ciężkie powieki, wyciągnięte łapki i różowe kapcie.",
    "Idzie do grządek w nocnej obronie pola.",
  ],
  spi: [
    "sen",
    "w niebieskiej szlafmycy. Zamknięte oczy i różowe policzki.",
    "W nocnej obronie pola, gdy trafi je poduszka.",
  ],
  zdrowe: [
    "po wyleczeniu",
    "w swoim zwykłym kolorze. Uśmiech i łapki w górze.",
    "W ostatnią noc na polu, po podlaniu lekiem.",
  ],
};
// Te trzy warzywa widać też w dzień na farmie (world/event-namiot.js, SPACER).
const NA_SPACERZE = ["marchewka", "ziemniak", "groszek"];
const SPACER_WARZYW = {
  zombie: " W dzień spaceruje też po ścieżce na farmie.",
  spi: "",
  zdrowe: " Potem podskakuje na ścieżce na farmie.",
};
const ZADANIE_ZOMBIE = {
  "noc-1": ["Biała poduszka w paski z różowymi falkami.", "Taką poduszką Sówka rzuca w nocnej obronie pola."],
  mikroskop: ["Niebieski mikroskop.", ""],
  "noc-2": ["Śpiąca cebula w szlafmycy.", ""],
  slina: ["Słoik z żółtą zakrętką, pełen błękitnej śliny.", ""],
  lek: ["Butelka z zielonym lekiem i bąbelkami.", "Jest też na karcie z receptą w Sowich Fiolkach."],
  "noc-3": ["Śpiąca dynia w szlafmycy.", ""],
  ziewniecie: ["Fioletowy obłoczek z napisem „aaa”.", "Taki obłoczek wylatuje z dzioba doktora Niekcieja."],
  leczenie: ["Turkusowa konewka z serduszkiem i plasterkiem.", ""],
};
const PROBA = {
  cukierek: ["Cukierek", "Różowy cukierek w paski."],
  salata: ["Sałata", "Mokra główka sałaty."],
  szczotka: ["Szczotka", "Brązowa szczotka z włosiem."],
  dzwonek: ["Dzwonek", "Złoty dzwonek hotelowy."],
  rachunek: ["Rachunek za prąd", "Biała kartka z żółtą błyskawicą."],
  znaczek: ["Znaczek", "Biały znaczek z zielonym listkiem."],
  kalafior: ["Kalafior z bułką tartą", "Mały kalafior na talerzyku."],
  skarpetka: ["Mokra skarpetka", "Błękitna skarpetka w paski, z której kapie woda."],
  krawat: ["Krawat", "Bordowy krawat w paski."],
};
const ZARAZEK = {
  jogurt: ["z jogurtu", "Różowy, okrągły zarazek z uśmiechem."],
  drozdze: ["drożdżowy", "Żółty zarazek z małym kolegą na głowie."],
  kichawka: ["od kichania", "Zielony zarazek z otwartą buzią."],
  glon: ["glon", "Morski zarazek w wielkich okularach."],
  katar: ["kataru", "Jasnozielony, uśmiechnięty zarazek."],
  muszka: ["w muszce", "Czarno-biały zarazek w muszce — ten, którego szukamy."],
};
const LEKARZ = {
  bulolog: ["Dr Bulisław", "Brązowa sowa z siwymi brwiami, w białym fartuchu ze stetoskopem."],
  dzupolog: ["Dr Stukpuk", "Dzięcioł z czerwonym czubem i długim dziobem, w białym fartuchu z czerwoną chustą."],
  piorkolog: ["Dr Pawcio", "Niebieski paw z rozłożonym ogonem i lusterkiem, w białym fartuchu."],
  szponobul: ["Dr Klekot", "Bocian w czepku z serduszkiem, z plasterkiem na nodze."],
  oczolog: ["Dr Gałka", "Mała sówka w wielkich okularach i białym fartuchu."],
  niekciej: ["Dr Niekciej", "Szara sowa w szlafmycy w gwiazdki leży pod różowym kocem."],
};
const KOZA = {
  stoi: [
    "stoi",
    "Czarno-biała koza we fraku i muszce, w białych rękawiczkach.",
    "Przy namiocie na farmie, w namiocie i w domu Sówki.",
  ],
  winna: [
    "ma wyrzuty sumienia",
    "Ta sama koza patrzy w bok i ma niepewną minę.",
    "W rozmowach w namiocie i w banku śliny.",
  ],
  slini: [
    "cieknie jej ślinka",
    "Koza z językiem na wierzchu i błękitnymi kroplami.",
    "W banku śliny, gdy widzi coś pysznego.",
  ],
  radosna: [
    "cieszy się",
    "Koza z zamkniętymi oczami i rękami w górze.",
    "W domu na farmie, gdy Sówka stoi obok, i w okienku rozmowy z nią.",
  ],
  znaczek: [
    "liże znaczek",
    "Koza z zamkniętymi oczami przykłada język do znaczka.",
    "Przy podpisaniu umowy w finale i co chwilę w domu na farmie.",
  ],
  walizka: [
    "z walizką",
    "Koza macha i trzyma szarą walizkę z napisem „K.K.”.",
    "Przy umowie w finale i przy namiocie po wyleczeniu warzyw.",
  ],
};
const SCENY_ZOMBIE = [
  [
    "wizyta",
    "Niewyspany gość",
    "Zielona Sowa Zombie w piżamie stoi w nocnych drzwiach, a obok dwa zaspane warzywa.",
    "Pierwsza rozmowa o dyżurze i początek powtórki eventu.",
  ],
  [
    "dyzur",
    "Doktor i Sowa Zombie",
    "Dr Bulisław i zaspana Sowa Zombie w namiocie, a między nimi serce z plasterkiem.",
    "Pierwsza rozmowa, gdy lekarz tłumaczy chorobę.",
  ],
  [
    "sledztwo",
    "Sowiedźmin z lupą",
    "Sowiedźmin ogląda przez lupę zaspany groszek. Za nim namiot.",
    "Pierwsza rozmowa, gdy Sowiedźmin mówi, skąd wzięła się zaraza.",
  ],
  [
    "winna",
    "Ktoś lizał po dwa",
    "Koza Kamerdyner w świetle lampy, obok sałata i marchewka. Napis „po dwa!”.",
    "Pierwsza rozmowa i rozmowa w namiocie na Farmie, po mikroskopie.",
  ],
  [
    "lozka",
    "Wolne grządki",
    "Noc na polu. Dr Bulisław, dwa zaspane warzywa i dwie wolne grządki.",
    "Pierwsza rozmowa, gdy lekarz prosi o obronę pola.",
  ],
  [
    "noc",
    "Idą!",
    "Noc na polu. Trzy zaspane warzywa, lecąca poduszka i dr Klekot.",
    "W namiocie na Farmie, przed pierwszą i drugą nocą.",
  ],
  [
    "nosze",
    "Śpiące warzywa",
    "Warzywa w szlafmycach śpią na piętrowym łóżku i na noszach. Obok dr Bulisław.",
    "W namiocie na Farmie, po pierwszej i drugiej nocy.",
  ],
  [
    "mikroskop",
    "Dr Gałka przy mikroskopie",
    "Dr Gałka i wielki mikroskop, a w dymku zarazek w muszce.",
    "W namiocie na Farmie, przed badaniem kropli.",
  ],
  [
    "podobny",
    "Zarazek podobny do kogoś",
    "Wielki zarazek w muszce, znak zapytania i Koza Kamerdyner w takiej samej muszce.",
    "W namiocie na Farmie, gdy gracz znajdzie zarazek.",
  ],
  [
    "dzien",
    "Namiot za dnia",
    "Dr Klekot i biały namiot w miętowe paski na zielonej trawie.",
    "W namiocie na Farmie, gdy trzeba poczekać do nocy.",
  ],
  [
    "slina",
    "Bank śliny",
    "Dr Stukpuk, pusty słoik i Koza Kamerdyner.",
    "W namiocie na Farmie, przed napełnianiem słoika.",
  ],
  [
    "sloik",
    "Pełny słoik",
    "Wielki słoik śliny w świetle i dumna Koza Kamerdyner.",
    "W namiocie na Farmie, gdy słoik jest pełny.",
  ],
  [
    "recepta",
    "Recepta",
    "Dr Bulisław i kartka: ślina, mięta, kołysanka, ślina.",
    "W namiocie na Farmie, gdy lek czeka w Sowich Fiolkach.",
  ],
  [
    "proba",
    "Tańcząca marchewka",
    "Zdrowa marchewka tańczy, a dr Pawcio i dr Gałka patrzą. Lecą nutki.",
    "W namiocie na Farmie, po zmieszaniu leku.",
  ],
  [
    "niekciej",
    "Dr Niekciej",
    "Dr Niekciej śpi pod kocem w świetle lampy.",
    "W namiocie na Farmie i w finale, gdy mówi „Nie kce mi się”.",
  ],
  [
    "dynia",
    "Wielka Dynia",
    "Noc na polu. Poduszka odbija się od wielkiej dyni, a obok leży dr Niekciej. Napis „boing!”.",
    "W namiocie na Farmie, przed trzecią nocą.",
  ],
  [
    "odkrycie",
    "Odkrycie",
    "Dr Gałka i dr Klekot z wykrzyknikami patrzą, jak dr Niekciej ziewa.",
    "W namiocie na Farmie, po trzeciej nocy.",
  ],
  [
    "lekgotowy",
    "Lek gotowy",
    "Dr Bulisław, wielka butelka zielonego leku i dwa ziewnięcia.",
    "W namiocie na Farmie, gdy lek jest gotowy.",
  ],
  [
    "konewka",
    "Konewka z lekiem",
    "Noc na polu. Sowa Zombie, konewka z serduszkiem i dr Bulisław.",
    "W namiocie na Farmie, przed wielkim leczeniem.",
  ],
  [
    "zdrowa",
    "Wszyscy zdrowi",
    "Brązowa, wyspana Sowa Zombie i trzy uśmiechnięte warzywa przed namiotem.",
    "W namiocie na Farmie, po wielkim leczeniu.",
  ],
  [
    "walizka",
    "Spakowana walizka",
    "Koza Kamerdyner macha przed namiotem i trzyma walizkę.",
    "W namiocie na Farmie, na końcu dyżuru.",
  ],
  [
    "podpis",
    "Umowa podpisana",
    "Wielka kartka „Umowa” ze znaczkiem i Koza Kamerdyner, która liże znaczek.",
    "W finale, zaraz po podpisaniu umowy.",
  ],
  ["medal", "Medal dla Niekcieja", "Dr Bulisław, złoty medal z napisem „zZ” i śpiący dr Niekciej.", "W finale."],
  [
    "dom",
    "Nowy dom",
    "Koza Kamerdyner cieszy się w pokoju z oknem i drzewkiem. Walizka stoi obok.",
    "Na końcu finału.",
  ],
];
const wPudelku = (tresc, bok = 64) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -10 ${bok + 12} ${bok + 16}" width="${bok}" height="${bok}">${tresc}</svg>`;
// Rysunek, który w Dziupli stoi w ramce `div`.
const samRysunek = (html) => html.slice(html.indexOf("<svg"), html.lastIndexOf("</svg>") + 6);
// Irokez, plecak i karaluch wystają poza ramkę 128 × 128 (w Dziupli widać je w całości) — tu ramka jest większa.
export const calyBohater = (html, gora = 18) =>
  html.replace('viewBox="0 0 128 128"', `viewBox="-8 ${-gora} 144 ${130 + gora}"`);
export const plansza = (tresc, w, h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${tresc}</svg>`;

// ---------- „Krytyczne Hu-hu” ----------

const RZECZ_MISTRZA = {
  "ksiega-neurosowa": [
    "Rdzawa książka z sową z anteną, śladem po kawie i napisem „1,5”.",
    "W Sowiej Ucieczce za Miastem, gdy szuka się podręcznika.",
    "Sowia Ucieczka",
  ],
  "kostki-k20": [
    "Trzy kostki dwudziestościenne: fioletowa, koralowa i morska. Na każdej jest 13.",
    "Na Sowich Torach, od półtora kilometra.",
    "Sowie Tory",
  ],
  "ksiega-wypad": [
    "Granatowo-żółta książka z puszczającą oko sówką, która pokazuje kciuk.",
    "W Dziupli, na liście zadań i na tacy, gdy gracz znalazł na Farmie właz.",
    "",
  ],
  cola: [
    "Świecąca, turkusowa butelka coli z sowimi oczami na etykiecie i czerwonym kapslem.",
    "Na karcie „Przepis z podręcznika” w Sowich Fiolkach.",
    "Sowie Fiolki",
  ],
  "ksiega-mlotek": [
    "Bordowa książka ze złotą ramką i młotkiem.",
    "W Sowich Ogrodach, gdy szuka się podręcznika.",
    "Sowie Ogrody",
  ],
  "kostki-k10": [
    "Różowa i niebieska kostka dziesięciościenna na łodyżce z listkami.",
    "W Łącz i Hoduj, gdy szuka się kostek.",
    "Łącz i Hoduj",
  ],
  "ksiega-40": [
    "Czarna książka ze złotymi skrzydłami, młotkiem, świeczką i napisem „40 000”.",
    "W Sowie w Chmurach, ponad 300 metrów nad ziemią.",
    "Sowa w Chmurach",
  ],
  "wiadro-k6": [
    "Szare wiadro, pełne białych i czerwonych kostek sześciennych.",
    "W Sowich Trójkach, gdy szuka się kostek.",
    "Sowie Trójki",
  ],
  "zlota-k20": [
    "Złota kostka dwudziestościenna w gniazdku. Jest na niej 20.",
    "W Dziupli, na liście zadań i na tacy, gdy Sowi Pupil odda kostkę.",
    "",
  ],
};
const SESJA_MISTRZA = {
  "sesja-neurosowa": ["Kurierką Turbiną", "Neurosowa"],
  "sesja-wypad": ["Mieszkańcem Schronu", "Wypad 2½"],
  "sesja-mlotek": ["Szczurołapem", "Młotek Fantasy"],
  "sesja-mlotek40": ["Kosmicznym Sowiarzem", "Młotek 40 000"],
};
export const STOLIK_MISTRZA = {
  neurosowa: [
    "Neurosowa",
    "Sowa Cyberpunk",
    "Na stole wielki kubek z napisem „3½”, rdzawy podręcznik i trzy k20. Lampa świeci na pomarańczowo.",
  ],
  wypad: [
    "Wypad 2½",
    "Sowa Postapo",
    "Na stole butelka coli z kapslami, granatowy podręcznik i zielony ekran z liczbą 77. Lampa świeci na zielono.",
  ],
  mlotek: [
    "Młotek Fantasy",
    "Sowa Czarodziej",
    "Na stole uśmiechnięta rzepa, świeca, bordowy podręcznik i dwie k10. Lampa świeci na fioletowo.",
  ],
  mlotek40: [
    "Młotek 40 000",
    "Sowa Duszkołap",
    "Na stole dwie figurki, czarny podręcznik i wiadro kostek. Lampa świeci na czerwono.",
  ],
};
const KOZA_MISTRZ = {
  taca: ["z tacą kostek", "Koza trzyma srebrną tacę z kolorowymi kostkami.", "W pierwszej rozmowie i w oknie Dziupli."],
  pusta: [
    "z pustą tacą",
    "Koza patrzy w bok z niepewną miną. Taca jest pusta.",
    "W rozmowie o przeciągu i gdy gaśnie światło przed finałem.",
  ],
  parawan: [
    "za ekranem Mistrza Gry",
    "Koza opowiada zza składanego ekranu z zegarem.",
    "Przy stole, na początku każdej przygody.",
  ],
  opowiada: ["opowiada", "Koza z uniesioną brwią i ręką w górze.", "Przy stole, gdy Koza Kamerdyner coś mówi."],
  lize: ["liże kostkę", "Koza z zamkniętymi oczami liże złotą k20.", "W pierwszej rozmowie, przy otwartym oknie."],
  radosna: ["cieszy się", "Koza z zamkniętymi oczami i rękami w górze.", "W zakończeniu eventu."],
};
const KOSTKA_MISTRZA = [
  ["k20-fiolet", "Fioletowa k20", "k20", "fiolet", 7, "Neurosowa"],
  ["k20-koral", "Koralowa k20", "k20", "koral", 13, "Neurosowa, a także w „Lochach i Smoczkach”."],
  ["k20-morska", "Morska k20", "k20", "morska", 1, "Neurosowa"],
  ["k10-roz", "Różowa k10 (dziesiątki)", "k10", "roz", 7, "Młotek Fantasy"],
  ["k10-blekit", "Niebieska k10 (jedności)", "k10", "blekit", 3, "Młotek Fantasy, a także w „Zewie Kapciulhu”."],
  ["k6-bialy", "Biała k6", "k6", "bialy", 5, "Młotek 40 000"],
  ["k6-czerwony", "Czerwona k6", "k6", "czerwony", 6, "Młotek 40 000, gdy gra Zielony z bandy ŁAAAP!"],
  ["k20-zloto", "Złota k20 na tacy", "k20", "zloto", 20, ""],
];
export const BOHATER_MISTRZA = {
  neurosowa: {
    kurierka: "Sowa w skórzanej pilotce z goglami i śmigłem, z torbą i listem.",
    monter: "Sowa z wąsem, w żółtym kasku i ogrodniczkach, z kluczem francuskim.",
    treserka: "Fioletowa sowa w czerwonej chuście w kropki. Siedzą na niej trzy karaluchy.",
  },
  wypad: {
    schronowiec: "Sowa z czubkiem, w niebieskim kombinezonie z numerem 113½ i z zielonym ekranem na skrzydle.",
    handlarka: "Sowa w kapeluszu z kapslami, z ogromnym plecakiem.",
    osilek: "Zielona sowa ze stokrotką na głowie i kaktusem w doniczce.",
  },
  mlotek: {
    szczurolap: "Sowa w zielonym kapeluszu z piórkiem, z serem na kiju i małym pieskiem.",
    pogromca: "Sowa z wielkim pomarańczowym irokezem i brodą, w fioletowych kapciach.",
    rzepa: "Sowa w różowej chuście i fartuszku, z koszem uśmiechniętych rzep.",
  },
  mlotek40: {
    sowiarz: "Sowa w niebieskiej zbroi ze złotem i okrągłymi naramiennikami.",
    kaplan: "Sowa w czerwonym kapturze, z zielonym okiem na lupie i małą drukarką.",
    zielony: "Zielona sowa w czerwonym hełmie z rogami, z czerwoną packą.",
  },
};
// Scena: nazwa, wspólny opis i to, co się zmienia przed rzutem, po udanym i po nieudanym.
export const SCENA_MISTRZA = {
  opony: [
    "Gang Rdzawych Opon",
    "Rdzawe pustkowie z ruinami miasta.",
    "Trzy sowy w kolcach stoją z oponą na środku drogi.",
    "Gang zjechał na pobocze i się śmieje, droga jest wolna.",
    "Gang stoi na drodze i chichocze: „HI HI HI”.",
  ],
  robot: [
    "Bar Pod Bezpiecznikiem",
    "Bar z neonem, robotem w muszce i lodówką.",
    "Robot trzyma bardzo długi rachunek.",
    "Robot śpi przykryty serwetką.",
    "Robot trzyma rachunek, a lodówka się uśmiecha i lecą nutki.",
  ],
  molokawa: [
    "Molokawa",
    "Ogromny czerwony ekspres do kawy na pustkowiu, na górze przycisk „MOCNA”.",
    "Ekspres jest zły i syczy: „pssss…”.",
    "Ekspres się uśmiecha, paruje i nalewa kawę z serduszkiem.",
    "Zdziwiony ekspres stoi w kałuży mleka.",
  ],
  nadzorca: [
    "Drzwi Schronu 113½",
    "Szary schron z okrągłymi drzwiami, uśmiechnięty Nadzorca i świecący karaluch.",
    "Drzwi są zamknięte.",
    "Drzwi są odsunięte i widać słońce, a karaluch dostaje serduszko.",
    "Drzwi odtoczyły się w drugą stronę, a Nadzorca się dziwi.",
  ],
  megatonka: [
    "Miasteczko Megatonka",
    "Pustynia z chatkami, wielką fioletową bańką i dwugłową kózką.",
    "Kózka trzyma czip między głowami.",
    "Obie głowy się śmieją, a czip jest przy bohaterze.",
    "Czip leży w kałuży.",
  ],
  pazur: [
    "Pazur Zagłady",
    "Jar z czerwonymi skałami i ogromnym, rogatym potworem.",
    "Potwór płacze, bo złamał paznokieć.",
    "Potwór ma różowe paznokcie i się uśmiecha. Obok serduszka.",
    "Potwór dalej płacze, a kawałek pazura odpadł.",
  ],
  karczma: [
    "Karczma Pod Zezowatym Gryfem",
    "Karczma z ladą, karczmarzem i kotłem gulaszu, który ma oczy.",
    "Gulasz patrzy na bohatera.",
    "Gulasz i karczmarz się śmieją, obok dymek „Smacznego!”.",
    "Gulasz i karczmarz się dziwią.",
  ],
  kanaly: [
    "Kanały",
    "Ciemny kanał z tabliczką „TU NIE MA SZCZUROLUDZI” i suszącymi się skarpetkami.",
    "W ciemności świecą dwie pary oczu.",
    "Trzy szczurki świętują z różowym tortem.",
    "Trzy szczurki wyglądają z tunelu, a jeden mówi: „Przerwa!”.",
  ],
  prorok: [
    "Siwy Prorok",
    "Prorok w kapturze stoi na murze, a nad nim wisi zielony księżyc z sera.",
    "Prorok ma wielką łyżkę, a księżyc się boi.",
    "Łyżka leży na ziemi, księżyc i prorok się uśmiechają.",
    "Prorok dalej trzyma łyżkę, a księżyc patrzy obojętnie.",
  ],
  duch: [
    "Duch Maszyny",
    "Fioletowa katedra ze świecami i czytnikiem, w którym mieszka zielony duszek.",
    "Duszek jest obrażony: „Hmpf!”. Drzwi są zamknięte.",
    "Duszek się uśmiecha, a drzwi są otwarte.",
    "Zdziwiony duszek iskrzy, a drzwi są zamknięte.",
  ],
  inkwizytor: [
    "Inkwizytor z pieczątką",
    "Sowa w wielkim kapeluszu stempluje w katedrze wszystko, nawet paprotkę: „HEREZJA!”.",
    "Inkwizytor trzyma pieczątkę.",
    "Inkwizytor się śmieje i mówi: „Papa!”.",
    "Bohater też dostał stempel.",
  ],
  fotel: [
    "Złoty Fotel",
    "Imperator w koronie śpi na złotym fotelu wśród gwiazd.",
    "Kocyk w kaczuszki leży na podłodze.",
    "Imperator śpi pod kocykiem w kaczuszki.",
    "Kocyk przykrywa tylko łapki.",
  ],
};
export const WERSJA_SCENY = [
  ["przed", undefined, "przed rzutem", "gdy gracz wybiera pomysł"],
  ["udany", true, "po udanym rzucie", "gdy rzut się udał"],
  ["nieudany", false, "po nieudanym rzucie", "gdy rzut się nie udał"],
];
const KONIEC_MISTRZA = {
  neurosowa: ["monter", "Bohater cieszy się obok parującego kubka z napisem „3½”."],
  wypad: ["handlarka", "Bohater cieszy się obok działającej pralki i baniek."],
  mlotek: ["pogromca", "Bohater cieszy się obok pomnika sera z napisem „DZIĘKUJEMY”."],
  mlotek40: ["kaplan", "Bohater cieszy się obok fotela, na którym pod kocykiem śpi Imperator."],
};
const WALKA_MISTRZA = [
  ["Kalendarz: groźny", "Wielki kalendarz „NIE MAM CZASU” ze złą miną macha mazakiem."],
  ["Kalendarz: jedna osoba", "Trochę mniejszy kalendarz, a obok niego Sowiedźmin."],
  ["Kalendarz: dwie osoby", "Kalendarz ma niepewną minę. Obok Sowiedźmin i Sowa Postapo."],
  ["Kalendarz: trzy osoby", "Kalendarz się martwi. Obok trzy sowy z drużyny."],
  ["Kalendarz: cała drużyna", "Mały, zdziwiony kalendarz, a obok cała drużyna razem z Niekciejem."],
];
const DRUZYNA_MISTRZA = ["sowiedzmin", "postapo", "duszkolap", "niekciej"];
const SCENY_MISTRZA = [
  [
    "drzwi",
    "Ktoś elegancki z tacą",
    "Koza Kamerdyner z tacą kostek stoi w Dziupli obok dębowych drzwi.",
    "Pierwsza rozmowa i początek powtórki eventu.",
  ],
  [
    "stol",
    "Drużyna przy stole",
    "Sowiedźmin, Koza Kamerdyner za ekranem i Niekciej pod kocem. Na stole ołówki, herbata i paluszki.",
    "Pierwsza rozmowa, gdy Koza Kamerdyner przedstawia drużynę.",
  ],
  [
    "okno",
    "Mycie kostek",
    "Koza Kamerdyner liże złotą kostkę, a reszta schnie na parapecie przy otwartym oknie.",
    "Pierwsza rozmowa, gdy opowiada, jak umyła kostki.",
  ],
  [
    "przeciag",
    "Przeciąg",
    "Podręczniki i kostki wylatują przez okno, a Koza Kamerdyner patrzy w bok z pustą tacą.",
    "Pierwsza rozmowa, tuż przed przyjęciem zadania.",
  ],
  [
    "cien",
    "Cień w Dziupli",
    "Ciemny pokój, wielki cień ze świecącymi oczami, Koza Kamerdyner i Niekciej.",
    "Na liście zadań, gdy wszystko jest zrobione i czas na finał.",
  ],
  [
    "kalendarz",
    "Kalendarz",
    "Kalendarz z groźną miną i błyskawicą, a przed nim zdziwieni Sowiedźmin i Sowa Postapo.",
    "Rozmowa na początku finału.",
  ],
  [
    "maly",
    "Kalendarz chce zagrać",
    "Mały, uśmiechnięty kalendarz z serduszkiem między Sową Duszkołap a Sowiedźminem.",
    "Zakończenie eventu.",
  ],
  [
    "wszyscy",
    "Wszyscy przy stole",
    "Cała drużyna, Koza Kamerdyner i Kalendarz przy stole pod kolorowymi chorągiewkami.",
    "Zakończenie eventu.",
  ],
  [
    "prezent",
    "Płaszcz Mistrza Gry",
    "Koza Kamerdyner cieszy się obok bordowego płaszcza z kapturem i tacy ze złotą k20.",
    "Ostatnia rozmowa, gdy gracz dostaje nagrody.",
  ],
];
const RZECZY_MISTRZA = MISTRZ.wskazowki.filter(({ typ, dodatek }) => typ !== "sesja" && !dodatek);
const RZECZY_NA_TACY = [
  ...RZECZY_MISTRZA.slice(0, 5),
  ...MISTRZ.wskazowki.filter(({ dodatek }) => dodatek).slice(0, 2),
];
const graSceny = (id) => Object.keys(PRZYGODY).find((gra) => PRZYGODY[gra].sceny.some((scena) => scena.id === id));

export const SECTION = {
  id: "eventy",
  title: "Sowie Eventy",
  range: [18000, 18499],
  note: "Rysunki eventów: „Kto liże cukierki?” (Sowa Noir), „Eliksir Dobrego Hu-hu” (Sowa Alchemik), „Listy z Wysokiej Dziupli” (Sowa Czarodziej), „Bunt Tostera 3000” (Sowa Cyberpunk), „Ostatnia czysta skarpetka” (Sowa Postapo), „Sowiedźmin i Potwór z Grządek” (Sowiedźmin), „Pogotowie Duszkowe” (Sowa Duszkołap) i „Noc Żywych Warzyw” (Sowa Zombie). Stroje z nagród są w dziale „Dziupla, menu i Butik”: Sowa Noir — numer 2233, Sowa Alchemik — numer 2234, Sowa Czarodziej — numer 2249, Sowa Cyberpunk — numer 2251, Sowa Postapo — numer 2252, Sowiedźmin — numer 2255, Sowa Duszkołap — numer 2257, Sowa Zombie — numer 2258. Gra z nagrody ma własny dział „Sowie Fiolki”.",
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
    {
      title: "Pogotowie Duszkowe — w grach i w Dziupli",
      note: "Lampka z duszkami (nagroda) jest w dziale „Dziupla, menu i Butik”.",
      items: [
        item(
          "event:duszki:sloik",
          "Słoik na duszki",
          "Mały szklany słoik z żółtą zakrętką i dwojgiem oczu w środku.",
          "Na karcie eventu w Dziupli i na kartach gier, w których jest jeszcze duszek do wytropienia.",
          DZIUPLA,
          rysunek(SLOIK_SVG, "#d9d2ff", 28),
        ),
        item(
          "event:duszki:okno",
          "Sowa Duszkołap w oknie",
          "Okrągłe nocne okno z księżycem, a w nim Sowa Duszkołap z rurą odkurzacza i różowy duszek.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(() => duszki.oknoGoscia(), "#f6e3c5"),
        ),
        item(
          "event:duszki:portret",
          "Sowa Duszkołap uśmiechnięta",
          "Błękitna sowa w kombinezonie z naszywką i w czołówce. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => duszki.portret("zadowolona"), "#fff6e3"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:duszki:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Strych świeci”" : "Pieczątka „Strych świeci ×2”",
            ile === 1
              ? "Fioletowa tabliczka z różowym duszkiem i napisem."
              : "Ta sama tabliczka z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => duszki.pieczatka(ile), "#cfc4f2"),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Pogotowie Duszkowe — duszki i strych",
      items: [
        ...DUSZKI.wskazowki
          .filter(({ gra }) => gra)
          .map(({ id, gra, tytul }) =>
            item(
              `event:duszki:duszek:${id}`,
              `Duszek ${tytul}`,
              DUSZEK[id],
              `Pokazuje się w grze ${GRY_LISTOW[gra]}, gdy gracz go wytropi. Potem na liście zadań i na strychu, gdzie trzeba go złapać światłem.`,
              ["Sowia Dziupla", GRY_LISTOW[gra]],
              rysunek(obrazekDuszka(id), "#cfc4f2", 18),
              { size: [140, 140] },
            ),
          ),
        ...Object.entries(BUULECZKI).map(([id, tresc]) =>
          item(
            `event:duszki:buleczka:${id}`,
            `Buułeczka: ${BULECZKA[id][0]}`,
            BULECZKA[id][1],
            "Na strychu, podczas łapania Buułeczek: każda lata osobno.",
            DZIUPLA,
            rysunek(wPudelku(tresc), "#cfc4f2", 18),
            { size: [140, 140] },
          ),
        ),
        item(
          "event:duszki:kalosz",
          "Kalosz Buutów",
          "Jeden czerwony kalosz.",
          "Na strychu, podczas łapania Buutów: kalosze skaczą osobno.",
          DZIUPLA,
          rysunek(wPudelku(KALOSZ), "#cfc4f2", 18),
          { size: [140, 140] },
        ),
        item(
          "event:duszki:burmistrz",
          "Buurmistrz strychu",
          "Duży, biały duch w cylindrze, z monoklem, szarfą i kluczem na łańcuchu.",
          "W finale na strychu. Do złapania potrzebne są dwa światła naraz.",
          DZIUPLA,
          rysunek(wPudelku(BUURMISTRZ, 128), "#cfc4f2", 12),
        ),
        item(
          "event:duszki:sloik-z-duszkiem",
          "Duszek w słoiku",
          "Szklany słoik z kolorową zakrętką z dziurkami, a w nim duszek na różowym kocyku.",
          "Po złapaniu duszka i na półce nad listą zadań. Każdy duszek ma słoik z inną zakrętką.",
          DZIUPLA,
          rysunek(() => duszki.sloik("buziak"), "#cfc4f2", 14),
        ),
        item(
          "event:duszki:strych-tlo",
          "Nocny strych",
          "Ciemny strych z belkami, okrągłym oknem, pajęczyną, pudłami i fotelem.",
          "Tło podczas łapania duszków.",
          DZIUPLA,
          rysunek(() => plansza(duszki.strych(), 320, 330), "#373268", 6),
          { size: [240, 250] },
        ),
        item(
          "event:duszki:skrzynki",
          "Skrzynki na strychu",
          "Trzy kartonowe skrzynki z ziemią i zielonymi listkami.",
          "Na strychu, podczas łapania Buuraka. Chowa się w nich i udaje buraka.",
          DZIUPLA,
          rysunek(
            () =>
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 215 300 85" width="300" height="85">${duszki.skrzynki()}</svg>`,
            "#6a5fa8",
            10,
          ),
          { size: [336, 120] },
        ),
      ],
    },
    {
      title: "Pogotowie Duszkowe — sceny rozmów",
      items: SCENY_DUSZKOW.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:duszki:scena:${id}`,
          nazwa,
          co,
          kiedy,
          DZIUPLA,
          rysunek(() => duszki.scena(id), "#6a5fa8", 8),
          {
            size: [336, 184],
          },
        ),
      ),
    },
    {
      title: "Noc Żywych Warzyw — na Farmie i w Dziupli",
      items: [
        item(
          "event:zombie:marchewka",
          "Zaspana marchewka",
          "Mała marchewka z ciężkimi powiekami.",
          "Znaczek eventu: na karcie w Dziupli, na karcie Sowiej Farmy i na karcie z receptą w Sowich Fiolkach.",
          ["Sowia Dziupla", "Sowie Fiolki"],
          rysunek(MARCHEWKA_SVG, "#d9d2ff", 28),
        ),
        item(
          "event:zombie:namiot",
          "Namiot „Anty-Bul”",
          "Biały namiot w miętowe paski, z serduszkiem z plasterkiem i różową chorągiewką.",
          "Stoi na farmie przy drodze do Sowiogrodu od drugiego dnia gry, dopóki trwa event. Stuknięcie otwiera rozmowę z lekarzami.",
          NA_FARMIE,
          rysunek(zombie.NAMIOT_SVG, "#cdeab0", 12),
        ),
        ...[
          [
            "chora",
            "Sowa Zombie przy namiocie",
            "Zielonkawa, zaspana sowa w piżamie w paski, z kiełkiem na głowie.",
            {},
          ],
          [
            "zdrowa",
            "Sowa Zombie wyleczona",
            "Ta sama sowa, już brązowa i wyspana. Cieszy się ze skrzydłami w górze.",
            { komplet: true },
          ],
        ].map(([id, nazwa, co, sprawa]) =>
          item(
            `event:zombie:przy-namiocie:${id}`,
            nazwa,
            co,
            id === "chora"
              ? "Stoi obok namiotu na farmie. Z każdym etapem jest trochę mniej zielona."
              : "Stoi obok namiotu na farmie po wyleczeniu wszystkich warzyw.",
            NA_FARMIE,
            rysunek(() => zombie.przyNamiocie(sprawa), "#cdeab0", 14),
          ),
        ),
        item(
          "event:zombie:okno",
          "Sowa Zombie w oknie",
          "Okrągłe nocne okno, a w nim zaspana Sowa Zombie w piżamie i drepcząca marchewka.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony. Po wyleczeniu za oknem jest dzień.",
          DZIUPLA,
          rysunek(() => zombie.oknoGoscia({}), "#f6e3c5"),
        ),
        item(
          "event:zombie:portret",
          "Sowa Zombie uśmiechnięta",
          "Brązowa, wyspana sowa w piżamie w paski, z kiełkiem na głowie. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => zombie.portret("zadowolona"), "#fff6e3"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:zombie:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Pole wyspane”" : "Pieczątka „Pole wyspane ×2”",
            ile === 1
              ? "Zielona tabliczka ze śpiącą marchewką i napisem."
              : "Ta sama tabliczka z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => zombie.pieczatka(ile), "#e3f2d4"),
            { size: [240, 110] },
          ),
        ),
        ...ZOMBIE.wskazowki.map(({ id, tytul }) =>
          item(
            `event:zombie:zadanie:${id}`,
            `Zadanie „${tytul}”`,
            ZADANIE_ZOMBIE[id][0],
            `Na liście zadań w Dziupli i w namiocie na Farmie. ${ZADANIE_ZOMBIE[id][1]}`.trim(),
            id === "lek" ? ["Sowia Dziupla", "Sowia Farma", "Sowie Fiolki"] : ["Sowia Dziupla", "Sowia Farma"],
            rysunek(zombie.DOWODY[id], "#fff6e3", 20),
            { size: [140, 140] },
          ),
        ),
      ],
    },
    {
      title: "Noc Żywych Warzyw — warzywa i nocne pole",
      items: [
        ...Object.entries(WARZYWO).flatMap(([rodzaj, [nazwa, co]]) =>
          Object.entries(STAN_WARZYWA).map(([stan, [podpis, wyglad, kiedy]]) =>
            item(
              `event:zombie:warzywo:${rodzaj}:${stan}`,
              `${nazwa}: ${podpis}`,
              rodzaj === "cebula" && stan === "zombie"
                ? "Cebula w trzech fioletowych piżamach, z plastrem na głowie. Każda poduszka zdejmuje jedną piżamę."
                : `${co} ${wyglad}`,
              kiedy + (NA_SPACERZE.includes(rodzaj) ? SPACER_WARZYW[stan] : ""),
              NA_FARMIE,
              rysunek(
                wPudelku(zombie.naPolu(rodzaj, stan, stan === "zombie" && rodzaj === "cebula" ? 3 : 0)),
                "#9cc9a4",
                14,
              ),
              { size: [120, 120] },
            ),
          ),
        ),
        item(
          "event:zombie:spioch",
          "Śpioch na grządce",
          "Warzywo w szlafmycy śpi pod różowym kocem w kratę.",
          "W nocnej obronie pola, gdy zombiak dojdzie do grządki i się na niej położy.",
          NA_FARMIE,
          rysunek(() => zombie.spioch("ziemniak").replace(/viewBox="[^"]*"/, 'viewBox="-4 -12 72 80"'), "#9cc9a4", 16),
          { size: [140, 140] },
        ),
        item(
          "event:zombie:sadzonka",
          "Sadzonka",
          "Zielona łodyżka z dwoma listkami.",
          "Rośnie na każdej wolnej grządce w nocnej obronie pola.",
          NA_FARMIE,
          rysunek(zombie.SADZONKA, "#8a5a3b", 30),
          { size: [140, 140] },
        ),
        item(
          "event:zombie:sowka",
          "Sówka broni pola",
          "Główka brązowej Sówki widziana od tyłu.",
          "Na dole nocnego pola. Stąd lecą poduszki.",
          NA_FARMIE,
          rysunek(zombie.SOWKA_RZUCA, "#9cc9a4", 24),
          { size: [140, 140] },
        ),
        item(
          "event:zombie:krople",
          "Lek z konewki",
          "Trzy zielone krople.",
          "Lecą zamiast poduszki w ostatnią noc, gdy Sówka leczy warzywa.",
          NA_FARMIE,
          rysunek(zombie.KROPLE_SVG, "#fff6e3", 30),
          { size: [140, 140] },
        ),
        item(
          "event:zombie:pole",
          "Nocne pole",
          "Ciemna trawa, fioletowy płotek, księżyc i pięć grządek na dole.",
          "Tło nocnej obrony pola w namiocie.",
          NA_FARMIE,
          rysunek(() => plansza(zombie.pole(), 320, 380), "#2f3563", 6),
          { size: [220, 256] },
        ),
      ],
    },
    {
      title: "Noc Żywych Warzyw — lekarze, badania i Koza Kamerdyner",
      note: "Koza Kamerdyner po evencie mieszka w domu Sówki na farmie i rano pomaga (nagroda).",
      items: [
        ...Object.entries(LEKARZ).map(([id, [nazwa, co]]) =>
          item(
            `event:zombie:lekarz:${id}`,
            nazwa,
            co,
            id === "bulolog"
              ? "Stoi przy namiocie na farmie i występuje w scenach eventu."
              : id === "niekciej"
                ? "W scenach eventu, na nocnym polu w trzecią noc i w zadaniu z ziewaniem."
                : "W scenach eventu w namiocie na farmie.",
            NA_FARMIE,
            rysunek(wPudelku(LEKARZE[id], 128), "#cfeee0", 12),
            { size: [160, 160] },
          ),
        ),
        item(
          "event:zombie:niekciej-ziewa",
          "Dr Niekciej ziewa",
          "Ta sama sowa pod kocem, z zamkniętymi oczami i szeroko otwartym dziobem.",
          "W trzecią noc na polu i w zadaniu z ziewaniem, gdy trzeba podstawić słoik.",
          NA_FARMIE,
          rysunek(() => zombie.niekciej(1), "#cfeee0", 12),
          { size: [160, 160] },
        ),
        ...Object.entries(KOZA).map(([id, [podpis, co, kiedy]]) =>
          item(
            `event:zombie:koza:${id}`,
            `Koza Kamerdyner: ${podpis}`,
            co,
            kiedy,
            kiedy.includes("finale") ? ["Sowia Farma", "Sowia Dziupla"] : NA_FARMIE,
            rysunek(() => zombie.kamerdyner(id), "#ffe9c4", 12),
            { size: [160, 160] },
          ),
        ),
        ...Object.entries(ZARAZEK).map(([id, [podpis, co]]) =>
          item(
            `event:zombie:zarazek:${id}`,
            `Zarazek ${podpis}`,
            co,
            "W kropli rosy pod mikroskopem, w namiocie na farmie.",
            NA_FARMIE,
            rysunek(wPudelku(zombie.ZARAZKI[id], 48), "#d8f0ff", 24),
            { size: [120, 120] },
          ),
        ),
        ...Object.entries(PROBA).map(([id, [nazwa, co]]) =>
          item(
            `event:zombie:proba:${id}`,
            `Próba: ${nazwa}`,
            co,
            "W banku śliny w namiocie na farmie: gracz pokazuje ją Kozie Kamerdyner.",
            NA_FARMIE,
            rysunek(wPudelku(zombie.PROBY[id], 48), "#fff6e3", 24),
            { size: [120, 120] },
          ),
        ),
        item(
          "event:zombie:sloik-ziewniec",
          "Słoik z ziewnięciami",
          "Szklany słoik z fioletowymi obłoczkami w środku.",
          "W namiocie na farmie, w zadaniu z ziewaniem doktora Niekcieja.",
          NA_FARMIE,
          rysunek(() => zombie.sloikZiewniec(3), "#cfeee0", 14),
          { size: [140, 140] },
        ),
        item(
          "event:zombie:znaczek-umowy",
          "Znaczek na umowie",
          "Biały ząbkowany znaczek z zielonym listkiem.",
          "W finale: pojawia się na umowie, gdy Koza Kamerdyner go poliże.",
          DZIUPLA,
          rysunek(() => zombie.znaczekUmowy(), "#fff6e3", 30),
          { size: [140, 140] },
        ),
      ],
    },
    {
      title: "Noc Żywych Warzyw — sceny rozmów",
      items: SCENY_ZOMBIE.map(([id, nazwa, co, kiedy]) =>
        item(
          `event:zombie:scena:${id}`,
          nazwa,
          co,
          kiedy,
          kiedy.includes("Farmie") ? ["Sowia Farma", "Sowia Dziupla"] : DZIUPLA,
          rysunek(() => zombie.scena(id), "#4f9d86", 8),
          { size: [336, 184] },
        ),
      ),
    },
    {
      title: "Krytyczne Hu-hu — w grach i na liście zadań",
      items: [
        item(
          "event:mistrz:kostka",
          "Kostka z sowimi oczami",
          "Fioletowa kostka dwudziestościenna z uszami, oczami i dziobem sowy.",
          "Znaczek eventu: na karcie w Dziupli, na kartach gier i na karcie z przepisem w Sowich Fiolkach.",
          ["Sowia Dziupla", "Sowie Fiolki"],
          rysunek(KOSTKA_SVG, "#f8dfe4", 28),
        ),
        ...RZECZY_MISTRZA.map(({ id, tytul }) => {
          const [co, kiedy, gra] = RZECZ_MISTRZA[id];
          return item(
            `event:mistrz:rzecz:${id}`,
            tytul,
            co,
            gra ? `${kiedy} Po znalezieniu także na liście zadań i na tacy w Dziupli.` : kiedy,
            gra ? [gra, "Sowia Dziupla"] : DZIUPLA,
            rysunek(obrazekRzeczy(id), "#fff6e3", 18),
            { size: [150, 150] },
          );
        }),
        item(
          "event:mistrz:wlaz",
          "Właz do schronu",
          "Szary, okrągły właz z żółto-niebieskim środkiem i numerem 113½.",
          "Na ulicy w Sowiogrodzie, dwie noce po przyjęciu zadania. Pod nim jest podręcznik „Wypad 2½”.",
          ["Sowia Farma"],
          rysunek(obrazekRzeczy("wlaz"), "#cfc4b4", 18),
          { size: [150, 150] },
        ),
        ...Object.entries(SESJA_MISTRZA).map(([id, [kto, gra]]) =>
          item(
            `event:mistrz:zadanie:${id}`,
            `Przygoda „${gra}”`,
            `Karta postaci z ${kto} i mała kostka.`,
            `Na liście zadań w Dziupli, gdy podręcznik i kostki do gry „${gra}” leżą na stole.`,
            DZIUPLA,
            rysunek(mistrz.DOWODY[id], "#fff3c4", 18),
            { size: [150, 150] },
          ),
        ),
        item(
          "event:mistrz:taca",
          "Taca nad listą zadań",
          "Srebrna taca z rzeczami z kampanii, a pod nią różowa z rzeczami z dodatku. Zamiast brakujących są znaki zapytania.",
          "Na górze listy zadań w Dziupli.",
          DZIUPLA,
          rysunek(() => samRysunek(mistrz.nadLista({ sprawa: { znalezione: RZECZY_NA_TACY } })), "#8d4a58", 8),
          { size: [336, 172] },
        ),
        item(
          "event:mistrz:gwiazdki",
          "Wynik przygody",
          "Trzy gwiazdki: złote za udane sceny, blade za brakujące.",
          "Przy rozegranej przygodzie na liście zadań i na karcie postaci po przygodzie.",
          DZIUPLA,
          rysunek(() => mistrz.gwiazdki(2), "#fff8ea", 14),
          { size: [180, 80] },
        ),
        item(
          "event:mistrz:okno",
          "Koza Kamerdyner w oknie",
          "Okrągłe nocne okno, a w nim czarno-biała koza z tacą kolorowych kostek.",
          "Zasłania zwykłe okno w Dziupli, gdy event jest włączony.",
          DZIUPLA,
          rysunek(() => mistrz.oknoGoscia(), "#f6e3c5"),
        ),
        item(
          "event:mistrz:portret",
          "Sowa Mistrz Gry",
          "Sówka w bordowym płaszczu z kapturem, z zapinką z k20 i ołówkiem za uchem. Ma zamknięte oczy.",
          "Na liście zadań po zakończeniu eventu, obok informacji o nagrodzie.",
          DZIUPLA,
          rysunek(() => mistrz.portret("zadowolona"), "#fff6e3"),
        ),
        ...[1, 2].map((ile) =>
          item(
            `event:mistrz:pieczatka-${ile}`,
            ile === 1 ? "Pieczątka „Mamy termin”" : "Pieczątka „Mamy termin ×2”",
            ile === 1
              ? "Bordowa tabliczka ze złotą k20 i napisem."
              : "Ta sama tabliczka z liczbą ukończonych edycji (×2, ×3…).",
            ile === 1
              ? "Na górze listy zadań, gdy gracz skończył event."
              : "Gdy właściciel powtórzył event i gracz skończył go jeszcze raz.",
            DZIUPLA,
            rysunek(() => mistrz.pieczatka(ile), "#f8dfe4"),
            { size: [240, 110] },
          ),
        ),
      ],
    },
    {
      title: "Krytyczne Hu-hu — stół, kostki i bohaterowie",
      items: [
        ...Object.entries(STOLIK_MISTRZA).map(([gra, [nazwa, gosc, co]]) =>
          item(
            `event:mistrz:stolik:${gra}`,
            `Stół do gry „${nazwa}”`,
            `Koza Kamerdyner za ekranem, ${gosc} i Niekciej pod kocem. ${co}`,
            `Na początku przygody „${nazwa}”.`,
            DZIUPLA,
            rysunek(() => mistrz.stolik(gra), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        ),
        ...Object.entries(KOZA_MISTRZ).map(([id, [nazwa, co, kiedy]]) =>
          item(
            `event:mistrz:koza:${id}`,
            `Koza Kamerdyner ${nazwa}`,
            `Czarno-biała. ${co}`,
            kiedy,
            DZIUPLA,
            rysunek(plansza(MISTRZ_GRY[id], 128, 128), "#ffe9c4", 12),
          ),
        ),
        item(
          "event:mistrz:lizanie",
          "Koza Kamerdyner liże kostki",
          "Głowa czarno-białej kozy z zamkniętymi oczami i bardzo długim językiem.",
          "Przy stole i w finale: pochyla się nad tacą, gdy gracz poprosi o liźnięcie.",
          DZIUPLA,
          rysunek(plansza(glowaKozy(oczyLizace, "") + JEZOR_LIZE, 128, 124), "#dcdbe2", 10),
        ),
        ...KOSTKA_MISTRZA.map(([id, nazwa, rodzaj, kolor, liczba, gra]) =>
          item(
            `event:mistrz:kostka:${id}`,
            nazwa,
            `Kostka z wynikiem ${rodzaj === "k10" && kolor === "roz" ? `${liczba}0` : liczba}. W trakcie rzutu liczba się zmienia.`,
            gra
              ? `Na tacy, w przygodzie „${gra.split(",")[0]}”${gra.includes(",") ? `, ${gra.split(", ")[1]}` : "."}`
              : "Na tacy w finale z Kalendarzem.",
            DZIUPLA,
            rysunek(plansza(rysunekKostki({ rodzaj, kolor }, liczba), 64, 64), "#dcdbe2", 18),
            { size: [120, 120] },
          ),
        ),
        ...Object.entries(BOHATER_MISTRZA).flatMap(([gra, opisy]) =>
          Object.entries(opisy).map(([id, opis]) =>
            item(
              `event:mistrz:bohater:${id}`,
              PRZYGODY[gra].bohaterowie.find((bohater) => bohater.id === id).imie,
              opis,
              `Postać do wyboru w przygodzie „${STOLIK_MISTRZA[gra][0]}”. Potem widać ją w każdej scenie.`,
              DZIUPLA,
              rysunek(() => calyBohater(mistrz.postac(id)), "#cfe4ff", 8),
            ),
          ),
        ),
      ],
    },
    {
      title: "Krytyczne Hu-hu — sceny przygód",
      note: "Po lewej stoi postać wybrana przez gracza. Tu jest pierwsza z sześciu.",
      items: Object.entries(SCENA_MISTRZA).flatMap(([id, [nazwa, tlo, ...zmiany]]) => {
        const gra = graSceny(id);
        return WERSJA_SCENY.map(([wersja, udany, podpis, kiedy], index) =>
          item(
            `event:mistrz:przygoda:${id}:${wersja}`,
            `${nazwa} — ${podpis}`,
            `${tlo} ${zmiany[index]}`,
            `W przygodzie „${STOLIK_MISTRZA[gra][0]}”, ${kiedy}.`,
            DZIUPLA,
            rysunek(() => mistrz.przygoda(id, udany, PRZYGODY[gra].bohaterowie[0].id), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        );
      }),
    },
    {
      title: "Krytyczne Hu-hu — zakończenia, Kalendarz i rozmowy",
      items: [
        ...Object.entries(KONIEC_MISTRZA).map(([gra, [kto, co]]) =>
          item(
            `event:mistrz:koniec:${gra}`,
            `Koniec przygody „${STOLIK_MISTRZA[gra][0]}”`,
            co,
            `Po ostatniej scenie przygody „${STOLIK_MISTRZA[gra][0]}”.`,
            DZIUPLA,
            rysunek(() => mistrz.zakonczenie(gra, kto), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        ),
        ...WALKA_MISTRZA.map(([nazwa, co], krok) =>
          item(
            `event:mistrz:walka:${krok}`,
            nazwa,
            co,
            "W finale, gdy gracz namawia drużynę na jeden termin. Z każdą osobą kalendarz maleje.",
            DZIUPLA,
            rysunek(() => mistrz.walka(krok, DRUZYNA_MISTRZA.slice(0, krok)), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        ),
        ...SCENY_MISTRZA.map(([id, nazwa, co, kiedy]) =>
          item(
            `event:mistrz:scena:${id}`,
            nazwa,
            co,
            kiedy,
            DZIUPLA,
            rysunek(() => mistrz.scena(id), "#8d4a58", 8),
            {
              size: [336, 184],
            },
          ),
        ),
      ],
    },
  ],
};
