// Atlas grafik — dział „Sowie Eventy” (SowieEventy/). „Kto liże cukierki?”: znajdźka z gier, Sowa Noir w oknie Dziupli,
// sceny rozmów, podejrzani, dowody i pieczątka. „Eliksir Dobrego Hu-hu”: fiolka, kociołek, Sowa Alchemik w oknie, sceny,
// pięć esencji i pieczątka. Stroje-nagrody są w dziale „Dziupla, menu i Butik”, w grupie skórek, a fiolki z finału
// Alchemika w dziale „Sowie Fiolki”. Następny event dostaje tu własne grupy.
import { ALCHEMIK, FIOLKA_SVG, KOCIOLEK_SVG } from "../../SowieEventy/alchemik/event.js";
import * as alchemik from "../../SowieEventy/alchemik/grafiki.js";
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

export const SECTION = {
  id: "eventy",
  title: "Sowie Eventy",
  range: [18000, 18499],
  note: "Rysunki eventów: „Kto liże cukierki?” (Sowa Noir) i „Eliksir Dobrego Hu-hu” (Sowa Alchemik). Stroje z nagród są w dziale „Dziupla, menu i Butik”: Sowa Noir — numer 2233, Sowa Alchemik — numer 2234. Gra z nagrody ma własny dział „Sowie Fiolki”.",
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
  ],
};
