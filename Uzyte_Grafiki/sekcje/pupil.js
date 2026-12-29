// Atlas grafik — dział „Sowi Pupil” (SowiPupil/). Zwierzątka rysuje `createPetView` (ten sam ruch co w grze, zatrzymany
// w wybranej chwili), pokoiki `roomSvg`, a karmę, ubranka, zabawki, meble, narzędzia i pocztówki ich własne funkcje.
// Plansze zabaw powstają z prawdziwych modułów `SowiPupil/zabawy/`. Karta gry i osiągnięcia są w dziale „Dziupla”.
import { CHARACTERS, POSTCARDS, SPECIES, SPECIES_IDS, STAGES } from "../../SowiPupil/config.js";
import { BITS, ICONS, needIcon } from "../../SowiPupil/ikony.js";
import { foodSvg } from "../../SowiPupil/karma.js";
import { bedSvg, messSvg, roomSvg, toySpot, WALLS } from "../../SowiPupil/pokoik.js";
import { FURNITURE, OUTFITS, SLOTS, TOYS, furnitureSvg, outfitSvg, toySvg, wornBy } from "../../SowiPupil/rzeczy.js";
import { TOOL_IDS, toolSvg } from "../../SowiPupil/ui/apteczka.js";
import { postcardSvg } from "../../SowiPupil/ui/babcia.js";
import { WASHING } from "../../SowiPupil/ui/mycie.js";
import { GAMES } from "../../SowiPupil/zabawy/index.js";
import { gamePicture } from "../../SowiPupil/zabawy/obrazki.js";
import { createPetView, drawPet } from "../../SowiPupil/zwierzak/widok.js";
import { drawSvg, fill, item } from "../kit.js";

const GAME = ["Sowi Pupil"];
const NAZWA = { koza: "Kózka", sowa: "Sówka", humbak: "Humbaczek" };
const DOPELNIACZ = { koza: "Kózki", sowa: "Sówki", humbak: "Humbaczka" };
const TLO = { koza: "#fdf0d2", sowa: "#f1e2cf", humbak: "#dff3f9" };

// ---------- Rysowanie ----------

const garderoba = new Map();
const jakoAdres = async (url) => {
  if (!garderoba.has(url)) {
    const pobranie = fetch(url).then((response) => response.text());
    garderoba.set(
      url,
      pobranie.then((text) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`),
    );
  }
  return garderoba.get(url);
};

// Rysunki gry są do wstawienia w stronę. Obrazek potrzebuje poprawnego XML-a i nie wczytuje cudzych plików, więc
// ubranka z Garderoby Sówki wklejamy do środka.
async function samodzielny(text) {
  const box = document.createElement("div");
  box.innerHTML = text;
  for (const image of box.querySelectorAll("image"))
    image.setAttribute("href", await jakoAdres(image.getAttribute("href")));
  return new XMLSerializer().serializeToString(box.firstElementChild);
}
const obraz =
  (svg, tlo = "#fff8ec", options = {}) =>
  async (context, w, h) => {
    fill(context, w, h, tlo);
    await drawSvg(context, await samodzielny(typeof svg === "function" ? svg() : svg), w, h, { pad: 10, ...options });
  };
const plik = (name) => async (context, w, h) =>
  obraz(await (await fetch(new URL(`../../assets/svg/pupil/${name}.svg`, import.meta.url))).text())(context, w, h);

// Zwierzątko w chwili `czas` animacji (sekundy); `kadr` — viewBox, gdy ruch wychodzi poza pudełko.
function poza({ species, stage, colors, outfit, animation = "stoi", trick = 0, czas = 0, kadr = "-10 -14 260 260" }) {
  const host = document.createElement("div");
  const view = createPetView(host, { random: () => 0.5 });
  view.show({ species, stage, colors: colors || SPECIES[species].umaszczenia[0].id, outfit });
  view.play(animation, { trick, restart: true });
  for (let left = czas; left > 0; left -= 0.05) view.update(Math.min(left, 0.05));
  host.firstElementChild.setAttribute("viewBox", kadr);
  return host.innerHTML;
}
const zwierzatko = (options) => obraz(() => poza(options), TLO[options.species], { pad: 6 });
const KADR_RUCHU = "-40 -70 320 320";
const KADR_Z_PODUSZKA = "-124 -106 356 356";

// Pokoik z oknem; `noc` — zgaszona lampka jak podczas snu.
const pokoj =
  (options, { noc = false, items = [] } = {}) =>
  async (context, w, h) => {
    fill(context, w, h, WALLS[options.species].sciana);
    const rysunki = items.map(([id, svg]) => {
      const [x, y] = toySpot(id);
      return svg.replace("<svg", `<svg x="${x - 38}" y="${y - 76}" width="76" height="78"`);
    });
    const svg = roomSvg(options).replace(/<\/svg>\s*$/, `${rysunki.join("")}</svg>`);
    await drawSvg(context, await samodzielny(svg), w, h, { pad: 0 });
    if (!noc) return;
    const cien = context.createLinearGradient(0, 0, 0, h);
    cien.addColorStop(0, "rgba(29, 26, 69, 0.72)");
    cien.addColorStop(1, "rgba(29, 26, 69, 0.42)");
    context.fillStyle = cien;
    context.fillRect(0, 0, w, h);
  };
const POKOJ = { size: [300, 330] };

// Generator liczb o stałym początku — plansze zabaw wyglądają za każdym razem tak samo.
function kostka(ziarno) {
  let stan = ziarno;
  return () => {
    stan = (stan * 1103515245 + 12345) % 2147483648;
    return stan / 2147483648;
  };
}

// Plansza zabawy po `czas` sekund: prawdziwy moduł gry na polu bez strony.
function plansza(id, species, stage, czas) {
  return async (context, w, h) => {
    const tlo = context.createLinearGradient(0, 0, 0, h);
    for (const [, kolor, miejsce] of GAMES[id].tlo.matchAll(/(#[\da-f]{6}) (\d+)%/g))
      tlo.addColorStop(Number(miejsce) / 100, kolor);
    context.fillStyle = tlo;
    context.fillRect(0, 0, w, h);
    const SVG = "http://www.w3.org/2000/svg";
    const tyl = document.createElementNS(SVG, "g");
    const przod = document.createElementNS(SVG, "g");
    const host = document.createElement("div");
    const view = createPetView(host, { random: () => 0.5 });
    view.show({ species, stage, colors: SPECIES[species].umaszczenia[0].id });
    let spot = { x: 200, y: 398, scale: 1, turn: 0 };
    const nic = () => {};
    const game = GAMES[id].create({
      tyl,
      przod,
      zwierzak: {
        play: view.play,
        place: (next) => (spot = { ...spot, ...next }),
        spot: () => spot,
        look: view.lookAt,
        art: view.art,
        point: ([x, y]) => ({ x: spot.x + (x - 120) * spot.scale, y: spot.y + (y - 222) * spot.scale }),
        show: (on) => (host.hidden = !on),
      },
      etap: stage,
      losuj: kostka(11),
      spokojnie: true,
      dzwiek: nic,
      glos: nic,
      powiedz: nic,
      drobina: nic,
      wybuch: nic,
      wynik: nic,
      koniec: nic,
    });
    for (let left = czas; left > 0; left -= 0.05) {
      game.update(0.05);
      view.update(0.05);
    }
    host.firstElementChild.setAttribute("x", "-130");
    host.firstElementChild.setAttribute("y", "-236");
    host.firstElementChild.setAttribute("width", "260");
    host.firstElementChild.setAttribute("height", "260");
    const pet = host.hidden
      ? ""
      : `<g transform="translate(${spot.x} ${spot.y}) rotate(${spot.turn}) scale(${spot.scale})">${host.innerHTML}</g>`;
    const svg = `<svg viewBox="0 0 400 440">${tyl.outerHTML}${pet}${przod.outerHTML}</svg>`;
    game.destroy?.();
    await drawSvg(context, await samodzielny(svg), w, h, { pad: 0 });
  };
}

// ---------- Opisy ----------

const WYGLAD = {
  koza: [
    "Wielka głowa, oklapnięte uszy i krótkie nóżki, jeszcze bez rogów.",
    "Stoi na chwiejnych nogach. Dwa guziczki zamiast rogów i kępka na czubku głowy.",
    "Długie nogi, krótkie rogi, rozczochrana grzywka i jedno ucho zawsze w bok.",
    "Duże zakręcone rogi, bródka, dzwoneczek i puszysty kołnierz.",
  ],
  sowa: [
    "Okrągła kula puchu. Widać tylko oczy, dziób i czubki stóp.",
    "Puch z pierwszymi piórkami, małe skrzydła i dwie sterczące kępki.",
    "Pół puchu, pół piór, a do tego długie skrzydła.",
    "Gładkie pióra, pełne uszka, wzorek na brzuszku i dostojna mina.",
  ],
  humbak: [
    "Okrągły jak piłeczka, z malutkimi płetwami i buzią na pół ciała. Siedzi w miednicy.",
    "Widać już ogon i jasny brzuszek w prążki. Siedzi w wannie na nóżkach.",
    "Wydłużony i zgrabny, z pierwszymi pąklami na nosku. Siedzi w drewnianej balii.",
    "Duży, z szerokimi płetwami i wyraźnymi pręgami. Siedzi w basenie.",
  ],
};
// Łóżka: [co widać, kadr pokoiku].
const LOZKO = {
  koza: [
    ["Wiklinowy koszyk.", "96 364 208 60"],
    ["Kupka siana.", "88 328 224 96"],
    ["Różowe, miękkie legowisko.", "76 334 248 92"],
    ["Drewniany domek dla Kózki z czerwonym dachem.", "60 156 280 266"],
  ],
  sowa: [
    ["Fioletowy koszyk z nitką włóczki.", "106 364 226 60"],
    ["Gniazdko z gałązek.", "88 352 224 70"],
    ["Gruba gałąź z listkiem.", "42 356 340 74"],
    ["Drewniana budka z zielonym dachem.", "68 156 264 266"],
  ],
};
const NACZYNIE = ["Miednica", "Wanna na nóżkach", "Drewniana balia", "Basen"];

// Ruchy wspólne: [animacja, chwila, nazwa, co widać, kiedy].
const RUCHY = [
  ["chodzi", 0.4, "spacer", "Idzie w stronę brzegu pokoiku.", "Co jakiś czas samo z siebie."],
  ["je", 0.9, "jedzenie", "Pochyla się nad jedzeniem i chrupie.", "Po stuknięciu miseczki."],
  ["glaskane", 0.6, "głaskanie", "Mruży oczy i nadstawia głowę.", "Gdy gracz głaszcze palcem."],
  ["radosc", 0.5, "radość", "Podskakuje z radości.", "Po zabawie, prezencie i w ulubionym miejscu głaskania."],
  ["ziewa", 1.1, "ziewanie", "Szeroko otwiera buzię.", "Gdy brakuje energii."],
  ["spi", 1.5, "sen", "Śpi z zamkniętymi oczami.", "Po zgaszeniu Lampki."],
  ["mycie", 0.7, "mycie", "Poddaje się czesaniu, suszeniu albo gąbce.", "Po stuknięciu „Umyj”."],
  ["kicha", 0.9, "kichanie", "Kichnięcie z całych sił.", "Przy przeziębieniu i w ostatnim kroku „Zatkanego noska”."],
  ["chore", 1, "osłabienie", "Smutne oczy i opuszczona głowa.", "Przy drobnej dolegliwości, do końca Apteczki."],
  ["niesmaczne", 0.8, "śmieszna mina", "Odsuwa się i krzywi.", "Po karmie, za którą nie przepada."],
  ["witaj", 0.8, "powitanie", "Macha na powitanie.", "Po wejściu do gry i po powrocie od Babci Uszatki."],
  ["prosi", 0.9, "prośba", "Patrzy wymownie i czeka.", "Gdy któraś z potrzeb jest niska."],
  ["zabawa", 0.6, "zabawa", "Bawi się zabawką.", "Po stuknięciu zabawki, a czasem samo."],
];

// Sztuczki: [co widać, chwila ruchu].
const SZTUCZKA = {
  raciczka: ["Podaje raciczkę.", 1.2],
  piruet: ["Kręci się wokół siebie.", 1.1],
  taniec: ["Tańczy na dwóch nogach.", 1.1],
  uklon: ["Kłania się z rozłożonymi skrzydłami.", 1.2],
  obrot: ["Obraca głowę dookoła.", 0.75],
  salto: ["Robi salto w powietrzu.", 0.75],
  pletwa: ["Macha płetwą.", 1.2],
  serce: ["Puszcza różową bańkę w kształcie serca.", 1.6],
  obrecz: ["Wyskakuje z wody i robi salto w żółto-różowej obręczy.", 1.1],
};
// Popisy: [co widać, chwila ruchu].
const POPIS = {
  koza: [
    ["Próbuje wstać, a potem siada na pupie.", 1],
    ["Podskakuje z czterech raciczek naraz.", 1.5],
    ["Bodzie fioletową poduszkę, aż lecą białe piórka.", 2.12],
    ["Wskakuje wysoko i patrzy na wszystkich z góry.", 1.5],
  ],
  sowa: [
    ["Chowa się w puchu.", 1.5],
    ["Obraca głowę za daleko i traci równowagę.", 1.35],
    ["Macha skrzydłami i unosi się trochę nad podłogą.", 1.5],
    ["Lata po pokoiku.", 1.5],
  ],
  humbak: [
    ["Puszcza nosem jedną bańkę i zezuje na nią.", 1.75],
    ["Chlapie ogonem i sam się tego boi.", 1.8],
    ["Staje na ogonie i macha płetwą.", 1.5],
    ["Robi fontannę, a za nią świeci mała tęcza.", 1.8],
  ],
};
const MINY = {
  otwarte: ["zwykłe oczy", "Duże oczy ze źrenicami, które patrzą za palcem.", "Przez większość czasu."],
  zamkniete: ["oczy zamknięte", "Dwie spokojne kreski.", "Podczas snu i mrugania."],
  radosne: ["oczy radosne", "Dwa wesołe łuki.", "Przy głaskaniu i radości."],
  smutne: ["oczy smutne", "Oczy ze spuszczonymi powiekami.", "Przy dolegliwości i proszeniu."],
  zdziwione: ["oczy zdziwione", "Bardzo szeroko otwarte oczy.", "Przy śmiesznych sytuacjach."],
  gwiazdki: ["oczy-gwiazdki", "Złote gwiazdki zamiast źrenic.", "Przy zachwycie."],
  serduszka: ["oczy-serduszka", "Różowe serduszka zamiast źrenic.", "Przy ulubionym smaku i miejscu głaskania."],
  oszolomione: ["oczy oszołomione", "Kręciołki zamiast źrenic.", "Gdy zakręci się w głowie."],
};
const ZNAK = {
  przytulak: "różowe serduszko na piersi",
  lobuziak: "czerwoną opaskę w kropki na głowie",
  smakosz: "śliniaczek w kratkę",
  elegancik: "granatową muszkę",
};
const KARMA = {
  sianko: "Żółte sianko w różowej miseczce.",
  marchewka: "Pomarańczowa marchewka z zieloną natką.",
  listek: "Zielony listek monstery z wycięciami.",
  ciasteczko: "Okrągłe ciasteczko owsiane z rodzynkami.",
  mlecze: "Bukiet żółtych mleczy z różową wstążką.",
  karton: "Biały karton po mleku z niebieską falką.",
  kasza: "Fioletowa miseczka kaszy z jagodami.",
  "zelkowa-myszka": "Różowa żelkowa myszka z długim ogonkiem.",
  zupka: "Zielona miseczka parującej zupki.",
  nalesnik: "Zwinięty naleśnik z borówkami na talerzyku.",
  swierszcz: "Brązowe ciasteczko w kształcie świerszcza na talerzyku.",
  kakao: "Różowy kubek kakao z pianką.",
  plankton: "Turkusowa miseczka zielonej zupki.",
  chrupki: "Różowe chrupki krewetkowe w niebieskiej miseczce.",
  wodorosty: "Zielone nitki wodorostów w żółtej miseczce.",
  rybka: "Piernikowa rybka z lukrem.",
  kryl: "Miętowy kubeczek z różowym krylem.",
  arbuz: "Plaster arbuza z pestkami.",
};
const BALAGAN = {
  bobki: ["Bobki", "Trzy brązowe kuleczki."],
  piorka: ["Piórka i okruszki", "Piórko i kilka okruszków."],
  kaluze: ["Kałuża", "Mała kałuża z kropelką."],
};
const MEBLE = {
  "dywanik-chmurka": "Błękitny, owalny dywanik w białe chmurki.",
  "girlanda-choragiewki": "Kolorowe chorągiewki na sznurku.",
  roslinka: "Monstera w doniczce, taka jak w Sowich Ogrodach.",
  "obraz-babcia": "Portret sowy w okularach i chustce, w ramce.",
  "lampka-ksiezyc": "Lampka w kształcie księżyca.",
  pufa: "Lawendowa pufa w kropki.",
  "dywanik-trawka": "Zielony dywanik z trawki.",
  "obraz-gory": "Górski widok w ramce.",
  okiennice: "Okiennice z serduszkami po bokach okna.",
  dzwonki: "Dzwonki na sznurku pod sufitem.",
  stog: "Wysoki stóg siana.",
  drapak: "Drapak do rogów owinięty sznurkiem, z piłeczką.",
  "dywanik-liscie": "Dywanik ułożony z listków.",
  "obraz-noc": "Nocny las w ramce.",
  "zaslonki-gwiazdki": "Zasłonki w gwiazdki po bokach okna.",
  swiatelka: "Gałąź ze światełkami pod sufitem.",
  gniazdo: "Gniazdo z kocykiem.",
  kukulka: "Budka z kukułką na ścianie.",
  "dywanik-fala": "Niebieski dywanik w fale.",
  kolo: "Koło ratunkowe na ścianie.",
  okienko: "Złota, okrągła rama okna jak na statku.",
  rozgwiazdy: "Girlanda z rozgwiazd.",
  muszla: "Fotel w kształcie muszli.",
  latarnia: "Mała latarnia morska.",
};
const IKONY = {
  karmienie: ["Nakarm", "Miseczka z siankiem.", "Duży przycisk na dole ekranu."],
  zabawa: ["Pobaw się", "Piłka w paski.", "Duży przycisk na dole ekranu."],
  mycie: ["Umyj", "Wanienka z pianą i bąbelkami.", "Duży przycisk na dole ekranu."],
  sen: ["Lampka", "Fioletowa lampka z gwiazdką.", "Duży przycisk na dole ekranu, gdy zwierzątko nie śpi."],
  obudz: ["Obudź", "Uśmiechnięte słoneczko.", "W miejscu Lampki, gdy zwierzątko śpi."],
  sztuczki: ["Sztuczki", "Uśmiechnięta złota gwiazda.", "Duży przycisk na dole ekranu (od Brzdąca)."],
  kramik: ["Kramik", "Stragan z daszkiem w paski.", "Na ścianie pokoiku (od Brzdąca)."],
  album: ["Album", "Fioletowy album ze zdjęciem.", "Na ścianie pokoiku."],
  apteczka: ["Apteczka", "Biała skrzynka z różowym krzyżykiem.", "Na ścianie pokoiku, gdy coś zwierzątku dolega."],
  zwierzatka: ["Domownicy", "Głowa zwierzątka w koszyku.", "Na ścianie pokoiku, gdy domowników jest więcej."],
  guzik: ["Guzik", "Pomarańczowy guzik z czterema dziurkami.", "Pieniądze gry: licznik u góry i ceny."],
  klodka: ["Kłódka", "Złota kłódka.", "Przy zabawach i rzeczach, na które trzeba podrosnąć."],
  ptaszek: ["Gotowe", "Zielony ptaszek.", "Przy rzeczach używanych i skończonych krokach."],
  serce: ["Serduszko", "Różowe serduszko.", "Przy ulubionym smaku i więzi."],
  nuta: ["Nutki", "Dwie fioletowe nutki.", "Przy melodiach i kołysance."],
};
const DROBINY = {
  serce: ["Serduszko", "przy głaskaniu"],
  gwiazdka: ["Gwiazdka", "przy sukcesie"],
  banka: ["Bańka", "przy kąpieli i zabawach Humbaczka"],
  piana: ["Piana", "przy kąpieli"],
  klaczek: ["Kłaczek", "przy czesaniu Kózki"],
  puch: ["Piórko", "przy suszeniu Sówki"],
  okruszek: ["Okruszek", "przy jedzeniu"],
  nutka: ["Nutka", "przy śpiewaniu"],
  kropla: ["Kropla", "przy pluskaniu"],
  zet: ["Literka Z", "podczas snu"],
  konfetti: ["Konfetti", "w Wielki dzień"],
};
const POTRZEBA = {
  brzuszek: ["Brzuszek", "Parująca miseczka"],
  humor: ["Humor", "Serduszko"],
  czystosc: ["Czystość", "Kropla wody"],
  energia: ["Energia", "Księżyc"],
};
const NARZEDZIE = {
  termometr: ["Termometr", "Termometr z czerwonym słupkiem.", "Przeziębienie"],
  kocyk: ["Kocyk", "Różowy kocyk w kratkę.", "Przeziębienie"],
  herbatka: ["Herbatka", "Zielony kubek z parującą herbatą.", "Przeziębienie"],
  umyj: ["Kropla wody", "Duża kropla.", "Zadarta raciczka"],
  plasterek: ["Plasterek", "Plasterek w kropki.", "Zadarta raciczka"],
  calus: ["Całus", "Różowe usta.", "Zadarta raciczka"],
  rumianek: ["Rumianek", "Żółty kubek z kwiatkiem rumianku.", "Brzuszek pełen kartonu"],
  masowanie: ["Masowanie", "Brzuszek ze strzałką w kółko.", "Brzuszek pełen kartonu"],
  rozplacz: ["Grzebyk", "Lawendowy grzebień.", "Poplątane piórka"],
  woda: ["Szklanka wody", "Szklanka z wodą.", "Czkawka „hu-hup!”"],
  dziob: ["Przytrzymaj dziób", "Dziób i palec, który go przytrzymuje.", "Czkawka „hu-hup!”"],
  inhalacja: ["Miseczka z parą", "Niebieska miska, z której unosi się para.", "Zatkany nosek"],
  apsik: ["Chusteczki", "Pudełko z wystającą chusteczką.", "Zatkany nosek"],
  kropelka: ["Kropelki", "Buteleczka z kapiącą kropelką.", "Piasek w oczku"],
};
const POCZTOWKA = {
  nalesniki: "Babcia Uszatka obok stosu naleśników z borówką.",
  sweterek: "Babcia i miętowy sweterek z czterema rękawami.",
  karty: "Babcia i dwie karty do gry.",
  ogrodek: "Babcia w ogródku przy rzodkiewkach.",
  drzemka: "Babcia śpi w fioletowym fotelu.",
  konfitury: "Babcia i otwarty słoik konfitur.",
  teatrzyk: "Babcia na scenie, obok uśmiechnięte drzewo.",
  gwiazdy: "Babcia śpi pod gwiazdami.",
};
// Zabawy: [obrazek na karcie, plansza, chwila planszy w sekundach].
const ZABAWA = {
  siano: ["Kopka siana z różowym guzikiem.", "Kopka siana, a pod nią pięć skarbów.", 0.5],
  skalki: [
    "Trzy skałki z trawą i strzałki skoków.",
    "Kózka na skałkach z trawą, na dole strzałki w lewo i w prawo.",
    0.5,
  ],
  szalik: [
    "Szalik w paski i strzałki w dwie strony.",
    "Kózka ciągnie szalik w paski, a kółko u góry pokazuje rytm.",
    1.2,
  ],
  akuku: ["Oczy mrugające zza liścia.", "Nocny las i sześć liści; za jednym mrugają oczy Sówki.", 1.2],
  echo: ["Cztery kolorowe pola i nutka.", "Sówka na gałęzi i cztery pola: serduszko, gwiazdka, kropla i listek.", 1],
  lot: ["Sówka leci przez kółko z chmurek.", "Sówka nad wzgórzami, przed nią kółka z chmurek.", 3.2],
  banki: ["Trzy bańki, w jednej gwiazdka.", "Humbaczek puszcza bańki; w niektórych są prezenty.", 3],
  pilka: ["Piłka na strumieniu wody.", "Piłka na fontannie Humbaczka i gwiazdka do złapania.", 1.2],
  piesn: ["Fala z nutkami.", "Humbaczek w głębi morza, a nad nim fala z nutek do prowadzenia palcem.", 1.5],
};
const INSTRUKCJA = [
  ["koza", "Kózka w koszyku", "Maluszek Kózki w wiklinowym koszyku.", "Karta gry, karty „Cel gry” i „Gdy Cię nie ma”."],
  [
    "sowa",
    "Sówka w koszyku",
    "Maluszek Sówki w fioletowym koszyku.",
    "Karta gry, karty „Cztery ikonki” i „Zabawy i Guziki”.",
  ],
  ["humbak", "Humbaczek w miednicy", "Maluszek Humbaczka w miednicy.", "Karta gry i karta „Głaskanie, mycie i sen”."],
  ["dorastanie", "Dorastanie", "Mała i dorosła karmelowa Kózka obok siebie.", "Karta „Dorastanie”."],
  ["karma", "Smakołyki", "Marchewka, karton po mleku i sianko.", "Karta „Karmienie”."],
  ["kramik", "Kramik", "Sówka z kwiatkiem, piłka i klocki.", "Karta „Kramik”."],
];

const PET = { size: [190, 190] };
const MALE = { size: [130, 130] };
const gatunkow = (lista) => (lista.length > 1 ? "Dla każdego gatunku." : `Tylko dla ${DOPELNIACZ[lista[0]]}.`);
const dla = (rzecz) => gatunkow(rzecz.gatunek ? [rzecz.gatunek] : SPECIES_IDS);

export const SECTION = {
  id: "pupil",
  title: "Sowi Pupil",
  range: [18500, 19999],
  note: "Zwierzątka, animacje i plansze zabaw to podgląd w jednej chwili ruchu. Karta gry i ikonki osiągnięć są w dziale „Dziupla, menu i Butik”.",
  groups: [
    ...SPECIES_IDS.map((species) => ({
      title: `${NAZWA[species]} — cztery etapy i trzy umaszczenia`,
      items: STAGES.flatMap(({ id, nazwa }, stage) =>
        SPECIES[species].umaszczenia.map((kolor) =>
          item(
            `pupil:${species}:${id}:${kolor.id}`,
            `${NAZWA[species]}: ${nazwa}, umaszczenie „${kolor.nazwa}”`,
            WYGLAD[species][stage],
            "W pokoiku, w Albumie i przy zabawach. Umaszczenie wybiera gracz przy przygarnięciu.",
            GAME,
            zwierzatko({ species, stage, colors: kolor.id }),
            PET,
          ),
        ),
      ),
    })),
    {
      title: "Dorosłe charaktery",
      note: "Charakter zależy od tego, co gracz robił ze zwierzątkiem najczęściej.",
      items: SPECIES_IDS.flatMap((species) =>
        CHARACTERS.map(({ id, nazwa }) =>
          item(
            `pupil:charakter:${species}:${id}`,
            `${NAZWA[species]}: ${nazwa}`,
            `Dorosłe zwierzątko ma ${ZNAK[id]}.`,
            "Po dorośnięciu, w pokoiku i w Albumie („Dorosłe wersje”).",
            GAME,
            obraz(
              () =>
                poza({
                  species,
                  stage: 3,
                  outfit: wornBy({ charakter: id, ubranko: "" }, drawPet(species, 3).kotwice),
                }),
              TLO[species],
              { pad: 6 },
            ),
            PET,
          ),
        ),
      ),
    },
    ...SPECIES_IDS.map((species) => ({
      title: `${NAZWA[species]} — ruchy`,
      note: "Każdy ruch ma cztery wersje, po jednej na etap. Tu widać Podlotka.",
      items: RUCHY.map(([animation, czas, nazwa, what, when]) =>
        item(
          `pupil:ruch:${species}:${animation}`,
          `${NAZWA[species]}: ${nazwa}`,
          what,
          when,
          GAME,
          zwierzatko({ species, stage: 2, animation, czas, kadr: KADR_RUCHU }),
          PET,
        ),
      ),
    })),
    {
      title: "Popisy — inny na każdym etapie",
      items: SPECIES_IDS.flatMap((species) =>
        STAGES.map(({ id, nazwa }, stage) =>
          item(
            `pupil:popis:${species}:${id}`,
            `Popis: ${NAZWA[species]}, ${nazwa}`,
            POPIS[species][stage][0],
            "Po dwóch szybkich stuknięciach w zwierzątko, w Wielki dzień, a czasem samo z siebie.",
            GAME,
            zwierzatko({
              species,
              stage,
              animation: "popis",
              czas: POPIS[species][stage][1],
              kadr: species === "koza" && stage === 2 ? KADR_Z_PODUSZKA : KADR_RUCHU,
            }),
            PET,
          ),
        ),
      ),
    },
    {
      title: "Sztuczki",
      items: SPECIES_IDS.flatMap((species) =>
        SPECIES[species].sztuczki.map(({ id, nazwa, etap }, trick) =>
          item(
            `pupil:sztuczka:${species}:${id}`,
            `Sztuczka: ${nazwa} (${NAZWA[species]})`,
            SZTUCZKA[id][0],
            `Po stuknięciu „Sztuczki”, od etapu ${STAGES[etap].nazwa}.`,
            GAME,
            zwierzatko({ species, stage: 3, animation: "sztuczka", trick, czas: SZTUCZKA[id][1], kadr: KADR_RUCHU }),
            PET,
          ),
        ),
      ),
    },
    {
      title: "Oczy (wspólne dla gatunków)",
      items: Object.entries(MINY).map(([id, [nazwa, what, when]]) =>
        item(
          `pupil:oczy:${id}`,
          `Mina: ${nazwa}`,
          `${what} Na przykładzie Sówki.`,
          when,
          GAME,
          obraz(
            () => {
              const { svg, tyl = "", przod = "" } = drawPet("sowa", 2, "orzech", { oczy: id, buzia: "usmiech" });
              return `<svg viewBox="30 0 180 180">${tyl}${svg}${przod}</svg>`;
            },
            TLO.sowa,
            { pad: 6 },
          ),
          MALE,
        ),
      ),
    },
    {
      title: "Miejsce do spania",
      items: [
        ...["koza", "sowa"].flatMap((species) =>
          STAGES.map(({ id, nazwa }, stage) =>
            item(
              `pupil:lozko:${species}:${id}`,
              `Łóżko ${DOPELNIACZ[species]}: ${nazwa}`,
              LOZKO[species][stage][0],
              "W pokoiku, za zwierzątkiem i przed nim. Zmienia się razem z etapem.",
              GAME,
              obraz(() => {
                const wnetrze = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
                const { tyl, przod } = bedSvg(species, stage);
                return `<svg viewBox="${LOZKO[species][stage][1]}">${wnetrze(tyl)}${wnetrze(przod)}</svg>`;
              }, TLO[species]),
              MALE,
            ),
          ),
        ),
        ...STAGES.map(({ id, nazwa }, stage) =>
          item(
            `pupil:naczynie:${id}`,
            `${NACZYNIE[stage]} (${nazwa} Humbaczka)`,
            `${NACZYNIE[stage]} z wodą, bez Humbaczka.`,
            "Humbaczek mieszka w niej na tym etapie.",
            GAME,
            obraz(() => {
              const { tyl = "", przod = "" } = drawPet("humbak", stage);
              return `<svg viewBox="-20 60 280 190">${tyl}${przod}</svg>`;
            }, TLO.humbak),
            { size: [170, 130] },
          ),
        ),
      ],
    },
    {
      title: "Pokoiki",
      items: [
        ...[
          ["koza", "Pokoik Kózki (stodółka)", "Ściana z desek, okno na łąkę i drewniana podłoga."],
          ["sowa", "Pokoik Sówki (dziupla)", "Ściana ze słojami drzewa i okrągłe okno wśród koron drzew."],
          ["humbak", "Pokoik Humbaczka (łazienka)", "Kafelki z bąbelkami i okno na morze."],
        ].map(([species, name, what]) =>
          item(`pupil:pokoik:${species}`, name, what, "Tło gry w dzień.", GAME, pokoj({ species }), POKOJ),
        ),
        ...[
          ["swit", "o świcie", "Różowe niebo i wschodzące słońce.", "Od 5 do 8 rano."],
          ["wieczor", "wieczorem", "Pomarańczowe niebo i zachodzące słońce.", "Od 18 do 21."],
          ["noc", "nocą", "Granatowe niebo, księżyc i gwiazdy.", "Od 21 do 5 rano."],
        ].map(([sky, nazwa, what, when]) =>
          item(
            `pupil:pora:${sky}`,
            `Okno ${nazwa}`,
            `${what} Na przykładzie pokoiku Kózki.`,
            `${when} Liczy się zegar telefonu.`,
            GAME,
            pokoj({ species: "koza", sky }),
            POKOJ,
          ),
        ),
        item(
          "pupil:pora:deszcz",
          "Okno w deszczowy dzień",
          "Chmury i spadające krople za oknem.",
          "Mniej więcej co czwarty dzień.",
          GAME,
          pokoj({ species: "koza", rain: true }),
          POKOJ,
        ),
        item(
          "pupil:pora:sen",
          "Pokoik ze zgaszoną lampką",
          "Granatowy półmrok na całym pokoiku.",
          "Po stuknięciu „Lampka”, aż zwierzątko się obudzi.",
          GAME,
          pokoj({ species: "koza", sky: "noc", lamp: false }, { noc: true }),
          POKOJ,
        ),
        item(
          "pupil:pokoik:urzadzony",
          "Pokoik urządzony rzeczami z Kramiku",
          "Pokoik Sówki z zasłonkami, światełkami, obrazem, kukułką, gniazdem, dywanikiem i zabawkami.",
          "Tak może wyglądać pokoik po zakupach.",
          GAME,
          pokoj(
            {
              species: "sowa",
              items: {
                okno: "zaslonki-gwiazdki",
                girlanda: "swiatelka",
                obraz: "obraz-noc",
                polka: "kukulka",
                kat2: "gniazdo",
                kat1: "roslinka",
                dywan: "dywanik-liscie",
                lampa: "lampka-ksiezyc",
              },
            },
            {
              items: ["pilka", "klocki", "myszka", "klebek"].map((id) => [id, toySvg(id)]),
            },
          ),
          POKOJ,
        ),
        ...Object.entries(BALAGAN).map(([id, [name, what]], index) =>
          item(
            `pupil:balagan:${id}`,
            `Bałagan: ${name}`,
            what,
            `Na podłodze w pokoiku ${DOPELNIACZ[SPECIES_IDS[index]]} co kilka godzin, najwyżej trzy sztuki. Znika po stuknięciu.`,
            GAME,
            obraz(messSvg(id), WALLS[SPECIES_IDS[index]].podloga),
            { size: [110, 110] },
          ),
        ),
      ],
    },
    {
      title: "Karma",
      items: SPECIES_IDS.flatMap((species) =>
        SPECIES[species].karma.map(({ id, nazwa, cena }) =>
          item(
            `pupil:karma:${id}`,
            `${nazwa} (${NAZWA[species]})`,
            KARMA[id],
            `W szufladzie „Nakarm”${cena ? ` i w Kramiku, cena: ${cena} Guziki` : ", za darmo"}.`.replace(
              "5 Guziki",
              "5 Guzików",
            ),
            GAME,
            obraz(foodSvg(id)),
            MALE,
          ),
        ),
      ),
    },
    {
      title: "Zabawki z Kramiku",
      items: TOYS.map((toy) =>
        item(
          `pupil:zabawka:${toy.id}`,
          toy.nazwa,
          `Zabawka do pokoiku. ${dla(toy)}`,
          `W Kramiku za ${toy.cena} Guzików, a po zakupie zawsze w pokoiku.`,
          GAME,
          obraz(toySvg(toy.id)),
          MALE,
        ),
      ),
    },
    {
      title: "Ubranka z Kramiku",
      note: "Każde ubranko pasuje do wszystkich gatunków na każdym etapie.",
      items: OUTFITS.map((outfit) =>
        item(
          `pupil:ubranko:${outfit.id}`,
          outfit.nazwa,
          outfit.plik ? "Ten sam rysunek co dodatek w Szafie Sówki." : "Ubranko narysowane dla Sowiego Pupila.",
          `W Kramiku za ${outfit.cena} Guzików i na zwierzątku, które je nosi.`,
          GAME,
          obraz(() => outfitSvg(outfit.id)),
          MALE,
        ),
      ),
    },
    {
      title: "Rzeczy do pokoiku z Kramiku",
      items: FURNITURE.map((thing) =>
        item(
          `pupil:mebel:${thing.id}`,
          thing.nazwa,
          `${MEBLE[thing.id]} ${dla(thing)}`,
          `W Kramiku za ${thing.cena} Guzików, a po zakupie w pokoiku. Miejsce: ${SLOTS[thing.miejsce]}.`,
          GAME,
          obraz(() => furnitureSvg(thing.id)),
          MALE,
        ),
      ),
    },
    {
      title: "Zabawy — obrazki i plansze",
      items: SPECIES_IDS.flatMap((species) =>
        SPECIES[species].zabawy.flatMap(({ id, nazwa, etap }) => [
          item(
            `pupil:zabawa:${id}:obrazek`,
            `Obrazek zabawy: ${nazwa}`,
            ZABAWA[id][0],
            `W szufladzie „W co się bawimy?”, od etapu ${STAGES[etap].nazwa}.`,
            GAME,
            obraz(gamePicture(id)),
            MALE,
          ),
          item(
            `pupil:zabawa:${id}:plansza`,
            `Plansza zabawy: ${nazwa}`,
            ZABAWA[id][1],
            "W czasie zabawy.",
            GAME,
            plansza(id, species, Math.max(2, etap), ZABAWA[id][2]),
            POKOJ,
          ),
        ]),
      ),
    },
    {
      title: "Mycie i Apteczka",
      items: [
        ...[
          ["szczotka", "Szczotka", "Drewniana szczotka do sierści.", "koza"],
          ["suszarka", "Suszarka", "Różowa suszarka z podmuchem.", "sowa"],
          ["gabka", "Gąbka", "Żółta gąbka z pianką.", "humbak"],
        ].map(([id, name, what, species]) =>
          item(
            `pupil:mycie:${id}`,
            name,
            what,
            `Po stuknięciu „Umyj” w pokoiku ${DOPELNIACZ[species]}.`,
            GAME,
            obraz(WASHING[id].obraz),
            MALE,
          ),
        ),
        ...TOOL_IDS.map((id) =>
          item(
            `pupil:apteczka:${id}`,
            `Apteczka: ${NARZEDZIE[id][0]}`,
            NARZEDZIE[id][1],
            `Krok recepty: ${NARZEDZIE[id][2]}. Obrazek pierwszego kroku jest też na naklejce „Dzielny pacjent” w Albumie.`,
            GAME,
            obraz(toolSvg(id)),
            MALE,
          ),
        ),
      ],
    },
    {
      title: "Pocztówki od Babci Uszatki",
      items: POSTCARDS.map(({ id, tekst }) =>
        item(
          `pupil:pocztowka:${id}`,
          `Pocztówka: ${POCZTOWKA[id].replace(/\.$/, "")}`,
          `${POCZTOWKA[id]} Podpis: „${tekst}”`,
          "Po powrocie z przerwy dłuższej niż 72 godziny (najwyżej jedna na tydzień), potem w Albumie.",
          GAME,
          obraz(postcardSvg(id)),
          { size: [220, 150] },
        ),
      ),
    },
    {
      title: "Ikony",
      items: [
        ...Object.entries(POTRZEBA).flatMap(([id, [nazwa, what]]) =>
          [
            [100, "pełny", "Gdy wszystko jest w porządku."],
            [30, "prawie pusty", "Gdy zwierzątko prosi o opiekę."],
          ].map(([value, stan, when]) =>
            item(
              `pupil:potrzeba:${id}:${value === 100 ? "pelna" : "pusta"}`,
              `Potrzeba: ${nazwa} (obrazek ${stan})`,
              `${what} wypełniona kolorem${value === 100 ? " do góry" : " tylko na dole"}.`.replace(
                /^(Serduszko|Księżyc) wypełniona/,
                (all, name) => `${name} ${name === "Serduszko" ? "wypełnione" : "wypełniony"}`,
              ),
              `U góry ekranu. ${when}`,
              GAME,
              obraz(needIcon(id, value)),
              { size: [110, 110] },
            ),
          ),
        ),
        ...Object.entries(ICONS).map(([id, svg]) =>
          item(
            `pupil:ikona:${id}`,
            `Ikona: ${IKONY[id][0]}`,
            IKONY[id][1],
            IKONY[id][2],
            GAME,
            obraz(svg, "#fff8ec", { pad: 18 }),
            { size: [110, 110] },
          ),
        ),
        ...Object.entries(BITS).map(([id, svg]) =>
          item(
            `pupil:drobina:${id}`,
            `Drobina: ${DROBINY[id][0]}`,
            "Mały rysunek, który wylatuje obok zwierzątka i znika.",
            `Leci w pokoiku ${DROBINY[id][1]}.`,
            GAME,
            obraz(svg, "#f3dfb8", { pad: 28 }),
            { size: [110, 110] },
          ),
        ),
      ],
    },
    {
      title: "Obrazki na karcie gry i w instrukcji „Jak grać?”",
      items: INSTRUKCJA.map(([id, name, what, when]) =>
        item(`pupil:instrukcja:${id}`, name, what, when, ["Sowi Pupil", "Sowia Dziupla i menu"], plik(id)),
      ),
    },
  ],
};
