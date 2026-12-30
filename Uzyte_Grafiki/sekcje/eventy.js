// Atlas grafik — dział „Sowie Eventy” (SowieEventy/). „Kto liże cukierki?”: znajdźka z gier, Sowa Noir w oknie Dziupli,
// sceny rozmów, podejrzani, dowody i pieczątka. „Eliksir Dobrego Hu-hu”: fiolka, kociołek, Sowa Alchemik w oknie, sceny,
// pięć esencji i pieczątka. „Listy z Wysokiej Dziupli”: koperta, skrzynka, Sowa Czarodziej w oknie, sceny, adresaci na
// znaczkach, dziewiąty list i obrazki zaklęć. Stroje-nagrody są w dziale „Dziupla, menu i Butik”, w grupie skórek, a fiolki z finału
// Alchemika w dziale „Sowie Fiolki”. Następny event dostaje tu własne grupy.
import { ALCHEMIK, FIOLKA_SVG, KOCIOLEK_SVG } from "../../SowieEventy/alchemik/event.js";
import * as alchemik from "../../SowieEventy/alchemik/grafiki.js";
import { SKRZYNKA, obrazekGry } from "../../SowieEventy/czarodziej/adresaci.js";
import { CZARODZIEJ, KOPERTA_SVG } from "../../SowieEventy/czarodziej/event.js";
import * as czarodziej from "../../SowieEventy/czarodziej/grafiki.js";
import { LUPA_SVG, NOIR } from "../../SowieEventy/noir/event.js";
import { FABULA } from "../../SowieEventy/noir/fabula.js";
import { DOWODY, PODEJRZANI, oknoGoscia, pieczatka, portret, scena } from "../../SowieEventy/noir/grafiki.js";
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
  note: "Rysunki eventów: „Kto liże cukierki?” (Sowa Noir), „Eliksir Dobrego Hu-hu” (Sowa Alchemik) i „Listy z Wysokiej Dziupli” (Sowa Czarodziej). Stroje z nagród są w dziale „Dziupla, menu i Butik”: Sowa Noir — numer 2233, Sowa Alchemik — numer 2234, Sowa Czarodziej — numer 2249. Gra z nagrody ma własny dział „Sowie Fiolki”.",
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
  ],
};
