// Atlas grafik — dział 16: Sowia Farma — stroje i rzeczy wypraw. Sówka w stroju każdej klasy i w wyglądach
// z Sowiego Butiku (render/art/outfits.js → drawOutfit, ten sam rysunek co na wyprawie) oraz ikony rzeczy z Kuźni
// i Skrzyni górniczej: broń, druga ręka, stroje, amulety, mikstury i wygląd (render/items.js → gearCanvas).
import { CLASSES, GEAR, LOOKS, POTIONS } from "../../SowiaFarma/data/mine.js";
import { drawOutfit } from "../../SowiaFarma/render/art/outfits.js";
import { drawOwl } from "../../shared/world/owl.js";
import { fill, item } from "../kit.js";
import { FARMA, drawIcon, farmaAtlas, items } from "./farma-kit.js";

const OWL_CARD = [180, 200];
const RIDE_CARD = [220, 220];
const OWL_BACK = "#efe3cf";
const ICON_CARD = [130, 130];
const ICON_BACK = "#fff6e3";
const PX = 200;
const WHERE_OWL = "Na wyprawach (kopalnia, Ciemny Las, Grota, lochy zamku) — gdy Sówka idzie na wyprawę w tej klasie.";

/** Sówka w stroju klasy `cls` (z `look` z Butiku) — warstwa stroju za nią, Sówka i warstwa przed nią. */
const dressed =
  (cls, look = null, scale = 0.62) =>
  async (context, w, h) => {
    fill(context, w, h, OWL_BACK);
    const atlas = await farmaAtlas();
    const size = Math.min(w, h) * scale;
    const x = w / 2;
    const y = h - 22;
    const options = { cls, look, size, time: 1 };
    drawOutfit(context, x, y, { ...options, layer: "behind" });
    drawOwl(context, atlas, x, y, { size });
    drawOutfit(context, x, y, { ...options, layer: "front" });
  };

const CLASS_TEXT = {
  wojowniczka: "Sówka w szarym hełmie-garnku z czerwonym piórkiem, z patykiem w skrzydle i tarczą z liścia.",
  czarodziejka: "Sówka w spiczastym kapeluszu czarodziejki i pelerynie, z różdżką z gałązki.",
  poszukiwaczka: "Sówka w kapeluszu poszukiwaczki skarbów, z torbą na pasku i skórzanym biczem.",
  astronautka: "Sówka w skafandrze z hełmem-bańką i plecakiem odrzutowym, z pistoletem na gwiezdny pył.",
  piratka: "Sówka w pirackim kapeluszu z piórem i czerwonej chuście w kropki, z lunetą i armatką z konfetti.",
  ogrodniczka: "Sówka z opaską z listkiem i pasem ninja, z konewką-wyrzutnią.",
  postapo:
    "Sówka w skórzanej kurtce z jednym rękawem i z czerwoną chustą, z goglami na czole, potarganym czubkiem i plastrem. W skrzydle ma strzelbę na skarpetki.",
};

const LOOK_ON_OWL = {
  "wyglad:helm-czajniczek": ["wojowniczka", "Sówka-Wojowniczka w hełmie w kształcie czajniczka zamiast garnka."],
  "wyglad:kapelusz-galaktyka": ["czarodziejka", "Sówka-Czarodziejka w granatowym kapeluszu w gwiazdy i planety."],
  "wyglad:kapelusz-humbak": ["poszukiwaczka", "Sówka-Poszukiwaczka w kapeluszu z piórem w kształcie humbaka."],
  "wyglad:lampa-humbak": ["wojowniczka", "Sówka (tu: Wojowniczka) z lampką-humbakiem kołyszącą się przy głowie."],
  "wyglad:wagonik-rakieta": [
    "wojowniczka",
    "Sówka (tu: Wojowniczka) w czerwono-białym wagoniku-rakiecie z płomykami pod spodem.",
  ],
};

// Wygląd Sówki na wyprawie z rzeczą `id`: czapka, lampa albo wagonik (rodzaj „zjazd”).
const lookOf = (id) => {
  const kind = LOOKS[id].kind;
  if (kind === "czapka") return { hat: id, lamp: false, ride: null };
  if (kind === "lampa") return { hat: null, lamp: true, ride: null };
  return { hat: null, lamp: false, ride: { fade: 1, up: 0 } };
};

// Karta ikony rzeczy z wyprawy (malarz przedmiotów, `gearCanvas`).
const icon = (key, name, what, when) =>
  item(
    `farma:wyprawa:rzecz:${key}`,
    name,
    what,
    when,
    FARMA,
    (context, w, h) => {
      fill(context, w, h, ICON_BACK);
      drawIcon(context, w, h, items.gearCanvas(key, PX), 104);
    },
    { size: ICON_CARD },
  );

// Klasy, które mogą używać rzeczy („każda klasa” albo nazwy).
const classNames = (gear) =>
  gear.classes.length === Object.keys(CLASSES).length
    ? "każda klasa"
    : gear.classes.map((cls) => CLASSES[cls].name).join(", ");

const WEAPON_TEXT = {
  "bron:patyk": "Prosty patyk z gałęzi z listkiem.",
  "bron:rozdzka-galazka": "Różdżka z brązowej drewnianej gałązki ze złotą gwiazdką na końcu.",
  "bron:bicz-skorzany": "Zwinięty brązowy bicz z rączką.",
  "bron:gwiezdny-pyl": "Biało-granatowy kosmiczny pistolet z różową gwiazdką.",
  "bron:armatka-konfetti": "Granatowa lufa armatki, z której wylatuje kolorowe konfetti.",
  "bron:konewka-wyrzutnia": "Zielona konewka z długim dzióbkiem zakończonym kropelką.",
  "bron:strzelba": "Drewniana strzelba z serduszkiem i szeroką lufą jak lejek, z której wystaje różowa skarpetka.",
  "bron:packa": "Żółta packa na muchy na czerwonej rączce.",
  "bron:kapec": "Różowy puchaty kapeć do rzucania.",
  "bron:miecz-swietlika": "Miecz z jasnym ostrzem w żółtej poświacie — świeci jak świetlik.",
  "bron:rozdzka-kometa": "Różdżka z gwiazdką i różowym ogonem komety.",
  "bron:bicz-kometa": "Złoty bicz z gwiazdką-kometą na końcu.",
  // Bronie na wyprawę za Dziupaki (punkt 6.13, 2026-12-20).
  "bron:walek": "Jasny drewniany wałek do ciasta z rączkami po obu końcach i obłoczkami mąki.",
  "bron:bankownica": "Lawendowa różdżka do baniek z kółkiem z błonką i dwiema bańkami w powietrzu.",
  "bron:sznurek": "Kremowy sznurek od prania zwinięty w pętle, z różową i błękitną klamerką.",
  "bron:brokat": "Różowy pistolet ze złotym dzióbkiem, a wokół kolorowe drobinki brokatu.",
  "bron:popcorn": "Armatka w czerwono-białe paski jak kubełek z kina, nad wylotem trzy ziarna popcornu.",
  "bron:shuriken": "Zielona czteroramienna gwiazdka-shuriken z liścia Monstery, z dziurkami jak w liściu.",
};
const METAL_TEXT = {
  miecz: ["miedzianym", "srebrnym", "złotym", "tęczowym"].map((metal) => `Miecz z ${metal} ostrzem.`),
  rozdzka: [
    ["miedzianym", "miedzianą"],
    ["srebrnym", "srebrną"],
    ["złotym", "złotą"],
    ["tęczowym", "tęczową"],
  ].map(([stick, star]) => `Różdżka z ${stick} trzonkiem (z białym błyskiem) i ${star} gwiazdką na końcu.`),
  bicz: ["miedzi", "srebra", "złota", "tęczy"].map((metal) => `Zwinięty bicz w kolorze ${metal}.`),
};

const HAND_TEXT = {
  "reka:tarcza-lisc": "Zielona tarcza w kształcie liścia.",
  "reka:tarcza-kora": "Owalna brązowa tarcza ze słojami drewna.",
  "reka:tarcza-krysztal": "Błękitna tarcza z kryształu.",
  "reka:ksiega": "Granatowa księga ze złotą gwiazdką na okładce.",
  "reka:latarka": "Mała latarenka z żółtym światłem i uchwytem.",
  "reka:kompas": "Okrągły kompas z czerwoną igłą.",
};
const OUTFIT_TEXT = {
  "stroj:pancerz-kora": "Brązowy napierśnik z kory w poziome pasy.",
  "stroj:kolczuga": "Szary napierśnik z rzędami łusek.",
  "stroj:zbroja-krysztalowa": "Błękitny napierśnik z kryształem w kształcie rombu.",
  "stroj:szata-mech": "Zielony pas szaty z mchu na brzuszku Sówki.",
  "stroj:szata-pajeczyna": "Jasny, srebrzysty pas szaty z pajęczyny.",
  "stroj:szata-gwiezdna": "Granatowy pas szaty ze złotymi gwiazdkami.",
  "stroj:kamizelka": "Dwie brązowe połówki kamizelki, każda z kieszenią.",
  "stroj:kamizelka-kieszonki": "Ta sama kamizelka z małymi kieszonkami naszytymi na kieszeniach.",
};
const AMULET_TEXT = {
  "amulet:kawowe-ziarenko": "Brązowe kawowe ziarenko na sznurku.",
  "amulet:piorko": "Białe piórko na sznurku.",
  "amulet:kozi-dzwoneczek": "Żółty kozi dzwoneczek na sznurku.",
  "amulet:kowadelko": "Stalowe kowadełko z rogiem na sznurku, z białym błyskiem i małą złotą gwiazdką.",
};
const POTION_TEXT = {
  "mikstura:herbatka": [
    "Filiżanka parującej herbatki na spodeczku.",
    "W Kuźni (dział „Na wyprawę”) i na wózku Kreta Wiesława; na pasie mikstur na wyprawie.",
  ],
  "mikstura:serduszek": [
    "Okrągła buteleczka z różową miksturą i białym serduszkiem.",
    "Z Sowiego Butiku (Wypluffki); na pasie mikstur na wyprawie.",
  ],
  "mikstura:wielka": [
    "Większa butelka z czerwoną miksturą i białym serduszkiem.",
    "Z Sowiego Butiku (Wypluffki); na pasie mikstur na wyprawie.",
  ],
};
const LOOK_TEXT = {
  "wyglad:lampa-humbak": "Niebiesko-biała lampka w kształcie humbaka ze świecącym żółtym okienkiem.",
  "wyglad:helm-czajniczek": "Biały czajniczek w niebieskie kwiatki.",
  "wyglad:kapelusz-galaktyka": "Fioletowy spiczasty kapelusz w gwiazdy, z planetą na czubku.",
  "wyglad:kapelusz-humbak": "Brązowy kapelusz z niebieskim piórem w kształcie humbaka.",
  "wyglad:wagonik-rakieta": "Czerwono-biały wagonik-rakieta z okienkiem i płomykami.",
};

// Opis broni: własny tekst albo opis metalu z poziomu kucia.
function weaponText(gear) {
  if (WEAPON_TEXT[gear.id]) return WEAPON_TEXT[gear.id];
  return METAL_TEXT[gear.kind][gear.tier - 1];
}

// Skąd rzecz: startowa, Butik (uderzenia albo wyprawy), półka broni za Dziupaki, boss, przyjaźń z Bogną albo Kuźnia.
function gearWhen(gear) {
  const who = `Klasa: ${classNames(gear)}.`;
  const where = "Ikona w Skrzyni górniczej i w Kuźni; ten sam rysunek Sówka nosi na wyprawie.";
  if (gear.classes.length === 1 && CLASSES[gear.classes[0]].nagroda)
    return `Od razu z klasą-nagrodą z Sowiego Eventu. ${who} ${where}`;
  if (gear.start) return `Od początku gry (rzecz startowa klasy). ${who} ${where}`;
  if (gear.premium === "hits") return `Z Sowiego Butiku (Wypluffki) — na ${gear.hits} uderzeń. ${who} ${where}`;
  if (gear.premium === "runs") return `Z Sowiego Butiku (Wypluffki) — na ${gear.runs} wypraw. ${who} ${where}`;
  if (gear.uses)
    return `Z Kuźni Kozy Bogny, półka „Bronie na wyprawę” — ${gear.uses} użyć za ${gear.dziupaki} Dziupaków. ${who} ${where}`;
  if (gear.boss) return `Nagroda od bossa albo do wykucia w Kuźni Kozy Bogny. ${who} ${where}`;
  if (gear.friend)
    return `Nagroda od Kozy Bogny za 10 kwiatków przyjaźni (list rano) — +1 do obrażeń. ${who} Ikona w Skrzyni górniczej; ten sam rysunek Sówka nosi na wyprawie.`;
  return `Do wykucia w Kuźni Kozy Bogny (monety i ruda). ${who} ${where}`;
}

const TEXTS = { bron: weaponText, reka: (gear) => HAND_TEXT[gear.id] };
TEXTS.stroj = (gear) => OUTFIT_TEXT[gear.id];
TEXTS.amulet = (gear) => AMULET_TEXT[gear.id];

// Karty wszystkich rzeczy z miejsca `slot` (broń, ręka, strój, amulet).
const gearOf = (slot) =>
  Object.values(GEAR)
    .filter((gear) => gear.slot === slot)
    .map((gear) => icon(gear.id, gear.name, TEXTS[slot](gear), gearWhen(gear)));

export const SECTION = {
  id: "farma-stroje",
  title: "Sowia Farma — stroje i rzeczy wypraw",
  range: [14000, 14499],
  note: "Sówka w stroju klasy na wyprawie i ikony rzeczy z Kuźni, Skrzyni górniczej i pasa mikstur. Wybrany strój (rzecz z działu „Stroje”), broń i druga ręka rysują się na Sówce tym samym rysunkiem co ikona.",
  groups: [
    {
      title: "Sówka w stroju klasy",
      note: "Klasy oznaczone gwiazdką kupuje się w Sowim Butiku. Sowa z Pustkowia to nagroda za event „Ostatnia czysta skarpetka”.",
      items: Object.entries(CLASSES).map(([cls, info]) =>
        item(
          `farma:wyprawa:stroj:${cls}`,
          `${info.name}${info.premium ? " ★" : ""}`,
          CLASS_TEXT[cls],
          WHERE_OWL,
          FARMA,
          dressed(cls),
          { size: OWL_CARD },
        ),
      ),
    },
    {
      title: "Wygląd z Sowiego Butiku na Sówce",
      note: "Rzeczy „tylko wygląd” — zmieniają rysunek, nie siłę. Zakłada się je w Skrzyni górniczej.",
      items: Object.entries(LOOK_ON_OWL).map(([id, [cls, what]]) =>
        item(
          `farma:wyprawa:wyglad:${id.split(":")[1]}`,
          LOOKS[id].name,
          what,
          LOOKS[id].kind === "zjazd"
            ? "Przy zjeździe na 1. poziom wyprawy — po kupnie w Sowim Butiku i założeniu."
            : "Na wyprawach — po kupnie w Sowim Butiku i założeniu w Skrzyni górniczej.",
          FARMA,
          dressed(cls, lookOf(id), LOOKS[id].kind === "zjazd" ? 0.5 : 0.62),
          { size: LOOKS[id].kind === "zjazd" ? RIDE_CARD : OWL_CARD },
        ),
      ),
    },
    { title: "Broń", items: gearOf("bron") },
    { title: "Druga ręka", items: gearOf("reka") },
    { title: "Stroje", items: gearOf("stroj") },
    { title: "Amulety", items: gearOf("amulet") },
    {
      title: "Mikstury",
      items: Object.keys(POTIONS).map((id) => icon(id, POTIONS[id].name, ...POTION_TEXT[id])),
    },
    {
      title: "Wygląd z Sowiego Butiku (ikony)",
      note: "Ikony w Butiku i w Skrzyni górniczej. Czapki rysuje ta sama grafika co na Sówce (wyżej) — zmiana jednej zmienia obie.",
      items: Object.keys(LOOKS).map((id) =>
        icon(id, LOOKS[id].name, LOOK_TEXT[id], `W Sowim Butiku i w Skrzyni górniczej (${LOOKS[id].note}).`),
      ),
    },
  ],
};
