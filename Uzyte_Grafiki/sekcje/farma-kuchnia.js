// Atlas grafik — dział 18: Sowia Farma — kuchnia (etap 4, Analiza 10: KU2–KU5; od Z3 — 13 dań z Zagrody, Analiza 11;
// od L6 — 5 leśnych przysmaków z runa, Analiza 13). Ikony 46 dań, mąki i cukru oraz
// sprzętu kuchennego (piekarnik, miedziane garnki) — malarz ikon gry (render/items.js, render/art/dishes.js), te same
// obrazki z pamięci co w grze. Ikonki osiągnięć Kucharka i Szefowa kuchni — w dziale „Dziupla, menu i Butik”;
// kuchenka i stół w Kuchni — w dziale „Sowia Farma — wnętrza”.
import { GLADES } from "../../SowiaFarma/data/forest.js";
import { FRIEND_GENITIVE } from "../../SowiaFarma/data/friends.js";
import { RECIPES, STAPLES } from "../../SowiaFarma/data/recipes.js";
import { fill, item } from "../kit.js";
import { FARMA, drawIcon, items } from "./farma-kit.js";

const CARD = [130, 130];
const BACK = "#fff6e3";
const PX = 200;

// Karta ikony kuchni (danie, składnik) z malarza przedmiotów na kremowym tle.
const icon = (key, name, what, when, source) =>
  item(
    `farma:kuchnia:${key}`,
    name,
    what,
    when,
    FARMA,
    (context, w, h) => {
      fill(context, w, h, BACK);
      drawIcon(context, w, h, source(), 104);
    },
    { size: CARD },
  );

/** Wygląd dań (prosty opis tego, co widać na ikonie). */
const DISH_WHAT = Object.freeze({
  zupaJarzynowa: "Żółta zupa w misce z zielonym paskiem, z kostkami marchewki i zielonymi kropkami ziół; nad nią para.",
  salatkaWiosenna: "Biała miseczka z różowym paskiem, pełna zielonej sałaty z listkami i plasterkami rzodkiewki.",
  zupaDyniowa:
    "Pomarańczowa zupa-krem w misce ze złotym paskiem, z białym zawijasem śmietany i zielonymi pestkami; para.",
  kapusniak: "Jasna zupa w misce z paseczkami kapusty i kostkami marchewki; para.",
  barszcz: "Czerwony barszcz w misce z kleksem śmietany i zielonym listkiem; para.",
  salatkaZimowa:
    "Ciemnozielona sałatka w misce z listkami jarmużu, białymi plasterkami rzodkwi i jasnymi kropkami roszponki.",
  kremPorowy: "Jasnozielona zupa-krem w misce z grzankami i białym zawijasem śmietany; para.",
  herbatkaLawendowa: "Kubek liliowej herbaty z fioletowymi kwiatuszkami lawendy; para.",
  herbatkaGorska: "Kubek bursztynowej herbaty z białymi gwiazdkami górskich kwiatów; para.",
  konfituraTruskawkowa: "Słoik czerwonej konfitury z kawałkami truskawek i zielonym listkiem.",
  konfituraRozana: "Słoik różowej konfitury z różowymi gwiazdkami płatków i jasnymi kropkami.",
  plackiZiemniaczane: "Stos złotych placków ziemniaczanych z kleksem śmietany na wierzchu.",
  plackiZCukinii: "Stos jasnych placków z cukinii z zielonym listkiem na wierzchu.",
  chlebKukurydziany: "Złoty bochenek chleba kukurydzianego na desce, z żółtymi ziarenkami kukurydzy.",
  zapiekankaWarzywna: "Blacha pomarańczowej zapiekanki z plasterkami pomidora i listkami ziół; para.",
  ciastoMarchewkowe: "Kawałek ciasta z kremem, ozdobiony pomarańczową marchewką z zieloną natką.",
  ciastoDyniowe: "Pomarańczowe ciasto dyniowe w foremce z kleksem bitej śmietany.",
  ciasteczkaWaniliowe: "Okrągłe waniliowe ciasteczka z czekoladowymi kropkami.",
  salatkaOwocowa: "Pucharek sałatki owocowej z kostkami melona, czerwonymi truskawkami i granatowymi borówkami.",
  koktajlTropikalny: "Szklanka żółtego koktajlu z plasterkiem owocu i zielonym listkiem.",
  lemoniadaArbuzowa: "Szklanka różowej lemoniady z kawałkiem arbuza i jasnymi pestkami.",
  gulaszGornika: "Garnek brązowego gulaszu z kostkami ziemniaków, grzybami i papryką; para.",
  zupaZLampek: "Miska złotej zupy z grzybów-lampek w jasnej poświacie, z pomarańczowymi i błękitnymi kropkami; para.",
  grzybowaZapiekanka: "Blacha zapiekanki z plasterkami grzybów i listkami ziół; para.",
  miodownik: "Kawałek miodownika polany złotym miodem.",
  curryZDalekichStron: "Talerz złotego curry z czerwonymi kropkami chili i zielonym listkiem.",
  pralinkiKakaowe: "Czekoladowe pralinki w papierowych foremkach, polane jasnym lukrem.",
  kandyzowanaZurawina: "Jasnoróżowy słoik z czerwonymi kandyzowanymi żurawinami i białymi iskierkami cukru.",
  // Dania z Zagrody (etap 4, Z3).
  nalesniki: "Dwa zwinięte naleśniki z różowym dżemem na błękitnym talerzu, polane różowym sosem i posypane cukrem.",
  pierogiZSerem: "Trzy pierogi z falbanką na miętowym talerzu, ze złotą przysmażoną cebulką i koperkiem; para.",
  jajecznicaZBoczkiem: "Ciemna patelnia z żółtą jajecznicą, różowymi paskami boczku i zielonym szczypiorkiem; para.",
  zapiekankaZSerem:
    "Błękitne naczynie z zapiekanką pod złotym serem, z różowymi kostkami boczku i plasterkami ziemniaków; para.",
  budynWaniliowy: "Pucharek żółtego budyniu z kleksem bitej śmietany, ziarenkami wanilii i gwiazdką.",
  biszkoptKaczy: "Kawałek żółtego biszkoptu z kremem, posypany pomarańczowymi kropkami, z żółtym piórkiem.",
  kakaoNaDobranoc: "Granatowy kubek w kropki z gorącym kakao, z białymi piankami i gwiazdką na dobranoc; para.",
  kanapkiGornika: "Dwie kromki chleba na desce z plastrami białego serka i różowym boczkiem.",
  skocznePlacuszki: "Stos złotych placuszków na różowym talerzu, polanych miodem, z kleksem śmietany.",
  tarczowaTarta: "Zielona tarta szpinakowa z plasterkami serka i listkiem, z wyciętym kawałkiem; para.",
  magnesoweMuffinki: "Dwie fioletowe babeczki z borówkami w czerwonych papilotkach w paski, z białymi iskierkami.",
  turboKoktajl: "Szklanka różowego koktajlu truskawkowego z zieloną słomką, truskawkami i żółtą iskierką.",
  podwojnyOmlet: "Szara patelnia z żółtym złożonym omletem, spod którego wystaje czerwona papryka, z listkiem.",
  // Leśne przysmaki z runa (Las za farmą, L6).
  jagodzianki: "Trzy złote bułeczki z granatowymi jagodami i białą kruszonką na błękitnym talerzyku.",
  pestoZCzosnku: "Słoik zielonego pesto z ciemnozieloną przykrywką w białe kropki, z listkiem czosnku i orzeszkiem.",
  herbatkaZDzikiejRozy: "Kremowy kubek czerwono-pomarańczowej herbatki z dwoma owocami dzikiej róży i listkiem; para.",
  konfituraZPoziomek:
    "Słoik jasnoczerwonej konfitury z drobnymi poziomkami i białą gwiazdką, z jasnozieloną przykrywką w białe kropki.",
  ciasteczkaOrzechowe:
    "Trzy brązowe ciasteczka z orzechami laskowymi i zielonym listkiem leszczyny na jasnozielonym talerzyku.",
});

const DISH_WHEN =
  "Po ugotowaniu w Kuchni: w plecaku i skrzyni, na karcie przepisu w oknie „Kuchnia” i w Książce kucharskiej, u Henia na targu, w Koszyku na drogę (Przedsionek kopalni, pasek walki) i w zamówieniach na tablicy ogłoszeń.";

/** Kiedy widać danie z Zagrody (Z3): skąd przepis. */
const penWhen = (entry) =>
  entry.from.friend
    ? ` Danie z Zagrody: rodzinny przepis Kózki ${FRIEND_GENITIVE[entry.from.friend]} (list za ${entry.from.flowers} kwiatki przyjaźni, gdy stoi Zagroda) — jej ulubione danie.`
    : " Danie z Zagrody: przepis w sklepie, gdy na farmie stoi Zagroda.";

// Sklepy z leśnymi przepisami (L6).
const FOREST_SHOP = Object.freeze({ kwiaciarnia: "w Kwiaciarni Płomykówki", kozy: "w Kozim Sklepiku" });

/** Kiedy widać leśny przysmak (L6): list Wujka po odzyskaniu polany albo sklep, gdy Las jest otwarty. */
const forestWhen = (entry) =>
  entry.from.letter
    ? ` Leśny przysmak z runa: przepis w liście Wujka Romana rano po odzyskaniu polany „${GLADES.find((glade) => glade.id === entry.from.glade).name}” w Lesie za farmą.`
    : ` Leśny przysmak z runa: przepis ${FOREST_SHOP[entry.from.shop]}, gdy Las za farmą jest otwarty.`;

const STAPLE_WHAT = Object.freeze({
  "kuchnia:maka": "Płócienny worek mąki z kłoskiem na boku.",
  "kuchnia:cukier": "Słoik cukru z białymi kostkami.",
});

export const SECTION = {
  id: "farma-kuchnia",
  title: "Sowia Farma — kuchnia",
  range: [15000, 15499],
  note: "Kuchnia w domu na farmie (etap 4): dania, składniki ze sklepu i sprzęt. Dania lepszej jakości mają w rogu ikony srebrne albo złote gwiazdki — tak jak plony.",
  groups: [
    {
      title: "Dania",
      note: "46 dań z przepisów — zupy i sałatki, herbatki i konfitury, placki i zapiekanki, ciasta, przysmaki z portu, dania górnicze, (od Z3) 13 dań z Zagrody z dwoma bonusami i (od L6) 5 leśnych przysmaków z runa. Wypieki (chleb, zapiekanki, ciasta, ciasteczka) — tylko z piekarnikiem.",
      items: RECIPES.map((entry) =>
        icon(
          `danie:${entry.id}`,
          entry.name,
          DISH_WHAT[entry.id],
          `${DISH_WHEN}${entry.oven ? " Wypiek — potrzebny piekarnik." : ""}${entry.zagroda ? penWhen(entry) : ""}${entry.las ? forestWhen(entry) : ""}`,
          () => items.canvasFor(`danie:${entry.id}`, PX),
        ),
      ),
    },
    {
      title: "Do kuchni",
      items: Object.entries(STAPLES).map(([key, info]) =>
        icon(
          key.replace(":", "-"),
          info.name,
          STAPLE_WHAT[key],
          `Kupowane w Kozim Sklepiku (grupa „Do kuchni”, ${info.price} Dziupaków), gdy w domu jest Kuchnia; w plecaku, skrzyni i na kartach przepisów. Nagroda za zadanie Wujka „Ugotuj pierwsze danie”.`,
          () => items.canvasFor(key, PX),
        ),
      ),
    },
    {
      title: "Sprzęt kuchni",
      items: [
        icon(
          "piekarnik",
          "Piekarnik",
          "Kremowy piekarnik z różowym panelem, dwoma czerwonymi pokrętłami i zieloną lampką; za szybką piecze się bochenek w pomarańczowej poświacie.",
          "W Warsztacie Pójdźki (zamówienie) i rano po zbudowaniu — w Kuchni obok kuchenki (ten sam rysunek, trochę wyższy niż kuchenka); stuknięcie otwiera okno „Kuchnia”.",
          () => items.canvasFor("sprzet:piekarnik", PX),
        ),
        icon(
          "garnki",
          "Miedziane garnki",
          "Trzy miedziane garnki różnej wielkości na drążku z hakami.",
          "W Kuźni Kozy Bogny (wykucie) i od razu potem na ścianie w Kuchni, nad kuchenką.",
          () => items.canvasFor("sprzet:garnki", PX),
        ),
      ],
    },
  ],
};
