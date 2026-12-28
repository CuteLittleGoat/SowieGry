// Atlas grafik — dział „Sowie Eventy”: rysunki eventów obejmujących wszystkie gry (SowieEventy/). Pierwszy event to
// „Kto liże cukierki?”: znajdźka z gier, Sowa Noir w oknie Dziupli, sceny rozmów, podejrzani, dowody i pieczątka.
// Stroje-nagrody są w dziale „Dziupla, menu i Butik”, w grupie skórek. Następny event dostaje tu własne grupy.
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

export const SECTION = {
  id: "eventy",
  title: "Sowie Eventy",
  range: [18000, 18499],
  note: "Rysunki eventów, które łączą wszystkie gry. Strój Sowa Noir (nagroda) jest w dziale „Dziupla, menu i Butik”, numer 2233.",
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
  ],
};
