// Sowia Farma — katalog roślin (Analiza 8, rozdz. 8.3–8.6 i 14): 53 rośliny na start w sześciu miejscach uprawy,
// rośliny premium (nasiona tylko za Wypluffki w Sowim Butiku — od 2026-11-30 Kalafior, z którego czasem wyrasta
// Kozi kalafior), rośliny od przyjaciół i nowe rośliny z Analizy 12 (R3 — 11 roślin wiosny i zimy, R4 — 10 roślin lata
// i jesieni, R5 — 6 roślin szklarni, palmiarni i domu, R6 — 12 roślin niezwykłych i fantazyjnych).
// Etap 4 (Z1, Analiza 11): 5 roślin-zwierzątek z Zagrody (4 w Zagrodzie, Kaczeńczyk w akwarium-stawie); za nimi
// 6 kozich odmian z Analizy 14 (etap M3 — niespodzianka, tylko w dokumentacji technicznej).
// Identyfikatory są na zawsze (zapis gry) — nowe rośliny tylko dopisujemy na końcu listy.
//
// Pola rośliny:
// - `place` — gdzie rośnie: pole, ogrod, szklarnia, palma (palmiarnia), staw (akwarium-staw), dom (doniczki),
//   zagroda (Zagroda — etap 4, Z1);
// - `seasons` — pory roku (tylko pole i ogród; w szklarni i w domu pory roku nie obowiązują);
// - `days` — dni do pierwszego plonu, `regrow` — co ile dni kolejny plon (null — roślina jednorazowa);
// - `seed` — cena nasion (w domu: sadzonki) w Dziupakach, `sell` — cena plonu ★, `yield` — sztuk z jednego zbioru;
// - `category` — warzywo, owoc, kwiat, egzotyczna, ozdobna, zagroda (roślinka-zwierzątko: składnik do kuchni —
//   nie łapią jej wybory „dowolne warzywo / kwiat”, „Sprzedaj wszystkie plony”, zamówienia ani hit dnia);
//   `root` — warzywo korzeniowe (dziki ryją);
// - `zimuje` — przetrwałaby zimę na polu (furtka „mróz”, `features.frost` — dziś nic nie umiera, rozdz. 5.5);
// - `product` — co daje roślina domowa: sadzonka albo kwiat (rozdz. 8.6); roślinka-zwierzątko — nazwa składnika
//   („Mleko”, „Jajko”…), pod którą jej plon jest w plecaku;
// - `noSurprise` — przy siewie nigdy nie losuje się kozia odmiana (`SURPRISES`) — roślinki-zwierzątka (prośba
//   właściciela z 2026-12-03: „Te rośliny nie podlegają zasadzie zmiany w kozie odmiany”);
// - `unlock` — odblokowanie: start, sprzedaż N plonów (`sold`), Ranga Miasteczka (`rank`), poziom szklarni
//   (`greenhouse`), palmiarnia (`palm`), akwarium (`pond`), `premium` — roślina premium: nigdy w Kozim Sklepiku,
//   w zamówieniach ani w hicie dnia; nasiona tylko za Wypluffki (data/items.js, PREMIUM_SEEDS; prośba właściciela
//   z 2026-11-30: „Dodaj też do sklepu jako nasiona rośliny premium "Kalafior"”), `friend` — roślina od przyjaciela
//   (etap 3, P4b-2c: nasiona albo sadzonka tylko w liście za 10 kwiatków — jak premium: nigdy w sklepie, zamówieniach,
//   prośbach ani w hicie dnia), `pen` — roślinka-zwierzątko: sadzonka u Klementyny, gdy stoi Zagroda (Kaczeńczyk —
//   gdy stoi też akwarium-staw), `surprise` — kozia odmiana z etapu M3 (Analiza 14): wyrasta tylko z nasion zwykłej
//   rośliny (`from`), nigdy nie jest „odblokowana” (sklep, zamówienia, hit dnia, nasiona w prezencie);
// - `bonus` — dodatek przy zbiorze: `{ item, chance }` (Kryształowy kwiat — czasem Różowy kryształ, sim/actions.js);
// - `from` — z jakich nasion roślina wyrasta, gdy nie ma własnych (Kozi kalafior — z nasion Kalafiora, kozie odmiany
//   z etapu M3 — z nasion zwykłej rośliny; „Wykop” oddaje nasiono tej rośliny);
// - `magic` — roślina niezwykła (Analiza 12, etap R6; null — zwykła): `{ kind, colors, silver }` — `glow` (gotowa do
//   zbioru świeci wieczorem, w deszcz i w szklarni: poświata i iskierki w kolorze `colors[0]`, render/magic.js),
//   `sparkle` (gotowa migocze iskierkami w kolorach `colors`), `puch` (przy zbiorze odlatują nasionka-sówki),
//   `deszcz` (w deszczowy dzień szansa na ★★ większa o `silver`, sim/actions.js);
// - `forms` — formy do zdań „prosi o 1 marchewkę / 2 marchewki / 5 marchewek”;
// - `look` — wygląd: `shape` z rysunków Sowich Ogrodów (`createPlantShapes`) albo rodzina rysunku Farmy (`family`),
//   kolory `color` i `accent`; `owl` — styl ulubiony przez gracza („mrugająca sówka jako kwiat”).
import { SEASONS } from "../config.js";

const ALL = SEASONS;

// Zamrożony wpis rośliny z domyślnymi polami (pory roku: pole i ogród — podane, inne miejsca — cały rok).
function plant(id, name, place, options) {
  return Object.freeze({
    id,
    name,
    place,
    seasons: Object.freeze(options.seasons || (place === "pole" || place === "ogrod" ? [] : ALL)),
    days: options.days,
    regrow: options.regrow ?? null,
    seed: options.seed,
    sell: options.sell,
    yield: options.yield ?? 1,
    category: options.category,
    root: Boolean(options.root),
    zimuje: Boolean(options.zimuje),
    product: options.product ?? null,
    noSurprise: Boolean(options.noSurprise),
    unlock: Object.freeze(options.unlock || { start: true }),
    from: options.from ?? null,
    bonus: options.bonus ? Object.freeze({ ...options.bonus }) : null,
    magic: options.magic
      ? Object.freeze({ ...options.magic, colors: Object.freeze([...(options.magic.colors || [])]) })
      : null,
    forms: Object.freeze(options.forms),
    look: Object.freeze(options.look),
  });
}

// Skróty kategorii: warzywo (pole), kwiat (ogród), egzotyczna, ozdobna (dom).
const veg = (id, name, seasons, options) =>
  plant(id, name, "pole", { category: "warzywo", ...options, seasons: Object.freeze(seasons) });
const flower = (id, name, seasons, options) =>
  plant(id, name, "ogrod", { category: "kwiat", ...options, seasons: Object.freeze(seasons) });
const exotic = (id, name, place, options) => plant(id, name, place, { category: "egzotyczna", ...options });
const house = (id, name, options) => plant(id, name, "dom", { category: "ozdobna", ...options });
// Roślinka-zwierzątko (etap 4, Z1): kategoria „zagroda”, bez kozich odmian, sadzonka po zbudowaniu Zagrody.
const animal = (id, name, place, options) =>
  plant(id, name, place, { category: "zagroda", noSurprise: true, unlock: { pen: true }, ...options });

export const PLANTS = Object.freeze([
  // ---------- Pole — wiosna ----------
  veg("rzodkiewka", "Rzodkiewka", ["wiosna"], {
    days: 3,
    seed: 10,
    sell: 29,
    root: true,
    forms: ["rzodkiewkę", "rzodkiewki", "rzodkiewek"],
    look: { family: "korzen", color: "#e8465a", accent: "#3fae6a" },
  }),
  veg("salata", "Sałata", ["wiosna"], {
    days: 4,
    seed: 15,
    sell: 48,
    forms: ["sałatę", "sałaty", "sałat"],
    look: { family: "glowka", color: "#8fdcaa", accent: "#3fae6a" },
  }),
  veg("marchew", "Marchew", ["wiosna"], {
    days: 4,
    seed: 20,
    sell: 56,
    root: true,
    forms: ["marchewkę", "marchewki", "marchewek"],
    look: { family: "korzen", color: "#ff9d4d", accent: "#3fae6a" },
  }),
  veg("groszek", "Groszek", ["wiosna"], {
    days: 6,
    regrow: 3,
    seed: 40,
    sell: 24,
    unlock: { sold: 20 },
    forms: ["strączek groszku", "strączki groszku", "strączków groszku"],
    look: { family: "pnacze", color: "#72bd68", accent: "#3fae6a" },
  }),
  veg("ziemniak", "Ziemniak", ["wiosna"], {
    days: 6,
    seed: 30,
    sell: 96,
    root: true,
    forms: ["ziemniaka", "ziemniaki", "ziemniaków"],
    look: { family: "korzen", color: "#c9a47e", accent: "#4f8a3c" },
  }),
  plant("truskawka", "Truskawka", "pole", {
    category: "owoc",
    seasons: ["wiosna", "lato"],
    days: 8,
    regrow: 4,
    seed: 60,
    sell: 35,
    zimuje: true,
    unlock: { sold: 60 },
    forms: ["truskawkę", "truskawki", "truskawek"],
    look: { family: "krzak", color: "#e8465a", accent: "#3fae6a" },
  }),

  // ---------- Pole — lato ----------
  veg("pomidor", "Pomidor", ["lato"], {
    days: 8,
    regrow: 3,
    seed: 50,
    sell: 29,
    forms: ["pomidora", "pomidory", "pomidorów"],
    look: { family: "krzak", color: "#e8465a", accent: "#2e8b57" },
  }),
  veg("ogorek", "Ogórek", ["lato"], {
    days: 6,
    regrow: 3,
    seed: 40,
    sell: 22,
    forms: ["ogórka", "ogórki", "ogórków"],
    look: { family: "pnacze", color: "#2e8b57", accent: "#f4c542" },
  }),
  veg("papryka", "Papryka", ["lato"], {
    days: 7,
    regrow: 3,
    seed: 60,
    sell: 35,
    unlock: { sold: 30 },
    forms: ["paprykę", "papryki", "papryk"],
    look: { family: "krzak", color: "#d9303e", accent: "#2e8b57" },
  }),
  veg("cukinia", "Cukinia", ["lato"], {
    days: 5,
    regrow: 2,
    seed: 45,
    sell: 19,
    forms: ["cukinię", "cukinie", "cukinii"],
    look: { family: "pnacze", color: "#3fae6a", accent: "#f4c542" },
  }),
  veg("kukurydza", "Kukurydza", ["lato", "jesien"], {
    days: 10,
    seed: 70,
    sell: 270,
    unlock: { sold: 80 },
    forms: ["kolbę kukurydzy", "kolby kukurydzy", "kolb kukurydzy"],
    look: { family: "kolba", color: "#f4c542", accent: "#3fae6a" },
  }),
  plant("arbuz", "Arbuz", "pole", {
    category: "owoc",
    seasons: ["lato"],
    days: 12,
    seed: 100,
    sell: 480,
    unlock: { rank: 2 },
    forms: ["arbuza", "arbuzy", "arbuzów"],
    look: { family: "dynia", color: "#2e8b57", accent: "#e8465a" },
  }),
  plant("slonecznik", "Słonecznik", "pole", {
    category: "kwiat",
    seasons: ["lato"],
    days: 7,
    seed: 45,
    sell: 175,
    unlock: { sold: 40 },
    forms: ["słonecznik", "słoneczniki", "słoneczników"],
    look: { shape: "sunflower", color: "#f4c542", accent: "#7a4b2a" },
  }),

  // ---------- Pole — jesień ----------
  veg("dynia", "Dynia", ["jesien"], {
    days: 10,
    seed: 80,
    sell: 350,
    forms: ["dynię", "dynie", "dyń"],
    look: { shape: "pumpkin", color: "#f08a24", accent: "#3f8b3f" },
  }),
  veg("kapusta", "Kapusta", ["jesien"], {
    days: 8,
    seed: 50,
    sell: 210,
    zimuje: true,
    forms: ["kapustę", "kapusty", "kapust"],
    look: { family: "glowka", color: "#8fdcaa", accent: "#2e8b57" },
  }),
  veg("burak", "Burak", ["jesien"], {
    days: 5,
    seed: 25,
    sell: 88,
    root: true,
    forms: ["buraka", "buraki", "buraków"],
    look: { family: "korzen", color: "#9b2d5a", accent: "#3fae6a" },
  }),
  veg("brokul", "Brokuł", ["jesien"], {
    days: 7,
    seed: 45,
    sell: 185,
    zimuje: true,
    unlock: { sold: 120 },
    forms: ["brokuła", "brokuły", "brokułów"],
    look: { family: "glowka", color: "#2e8b57", accent: "#3f8b5b" },
  }),
  plant("zurawina", "Żurawina", "pole", {
    category: "owoc",
    seasons: ["jesien"],
    days: 9,
    regrow: 4,
    seed: 90,
    sell: 48,
    yield: 2,
    zimuje: true,
    unlock: { rank: 3 },
    forms: ["garść żurawiny", "garście żurawiny", "garści żurawiny"],
    look: { family: "krzak", color: "#d9303e", accent: "#4f8a3c" },
  }),

  // ---------- Pole — zima ----------
  veg("jarmuz", "Jarmuż", ["zima"], {
    days: 6,
    seed: 40,
    sell: 150,
    zimuje: true,
    forms: ["jarmuż", "jarmuże", "jarmużów"],
    look: { family: "glowka", color: "#417b64", accent: "#9b6ddb" },
  }),
  veg("czosnek", "Czosnek", ["zima"], {
    days: 8,
    seed: 50,
    sell: 210,
    zimuje: true,
    forms: ["główkę czosnku", "główki czosnku", "główek czosnku"],
    look: { family: "korzen", color: "#fffaf2", accent: "#72bd68" },
  }),

  // ---------- Ogród kwiatowy ----------
  flower("tulipan", "Tulipan", ["wiosna"], {
    days: 4,
    seed: 20,
    sell: 64,
    forms: ["tulipana", "tulipany", "tulipanów"],
    look: { family: "kwiat", color: "#e8465a", accent: "#3fae6a" },
  }),
  flower("zonkil", "Żonkil", ["wiosna"], {
    days: 5,
    seed: 25,
    sell: 80,
    unlock: { sold: 20 },
    forms: ["żonkila", "żonkile", "żonkili"],
    look: { family: "kwiat", color: "#f4c542", accent: "#3fae6a" },
  }),
  flower("mak", "Mak", ["lato"], {
    days: 4,
    seed: 20,
    sell: 67,
    forms: ["mak", "maki", "maków"],
    look: { family: "kwiat", color: "#d9303e", accent: "#3b2f4a" },
  }),
  flower("chaber", "Chaber", ["lato"], {
    days: 5,
    seed: 25,
    sell: 83,
    unlock: { sold: 50 },
    forms: ["chaber", "chabry", "chabrów"],
    look: { family: "kwiat", color: "#4d9de0", accent: "#3fae6a" },
  }),
  flower("lawenda", "Lawenda", ["lato"], {
    days: 7,
    seed: 40,
    sell: 150,
    unlock: { rank: 2 },
    forms: ["bukiecik lawendy", "bukieciki lawendy", "bukiecików lawendy"],
    look: { shape: "lavender", color: "#7f6fd1", accent: "#5a9a3a" },
  }),
  flower("dalia", "Dalia", ["jesien"], {
    days: 6,
    seed: 35,
    sell: 130,
    forms: ["dalię", "dalie", "dalii"],
    look: { family: "kwiat", color: "#ff6f91", accent: "#2e8b57" },
  }),
  flower("wrzos", "Wrzos", ["jesien"], {
    days: 5,
    seed: 30,
    sell: 105,
    zimuje: true,
    unlock: { sold: 100 },
    forms: ["wrzos", "wrzosy", "wrzosów"],
    look: { family: "krzak", color: "#9b6ddb", accent: "#4f8a3c" },
  }),
  flower("ciemiernik", "Ciemiernik", ["zima"], {
    days: 7,
    seed: 45,
    sell: 170,
    zimuje: true,
    forms: ["ciemiernik", "ciemierniki", "ciemierników"],
    look: { shape: "flower", color: "#2e6b4a", accent: "#fffaf2" },
  }),
  flower("roza", "Róża", ["wiosna", "lato", "jesien"], {
    days: 9,
    regrow: 3,
    seed: 80,
    sell: 51,
    zimuje: true,
    unlock: { rank: 3 },
    forms: ["różę", "róże", "róż"],
    look: { family: "krzak", color: "#e8465a", accent: "#2e8b57" },
  }),

  // ---------- Szklarnia (dowolna pora roku) ----------
  exotic("ananas", "Ananas", "szklarnia", {
    days: 12,
    seed: 150,
    sell: 400,
    unlock: { greenhouse: 1 },
    forms: ["ananasa", "ananasy", "ananasów"],
    look: { family: "rozeta", color: "#f4c542", accent: "#2e8b57" },
  }),
  exotic("kawa", "Kawa", "szklarnia", {
    days: 10,
    regrow: 4,
    seed: 120,
    sell: 75,
    unlock: { greenhouse: 2 },
    forms: ["garść kawy", "garście kawy", "garści kawy"],
    look: { family: "krzak", color: "#8a5a3b", accent: "#2e8b57" },
  }),
  exotic("kakao", "Kakao", "szklarnia", {
    days: 11,
    regrow: 5,
    seed: 130,
    sell: 110,
    unlock: { greenhouse: 3 },
    forms: ["strąk kakao", "strąki kakao", "strąków kakao"],
    look: { family: "krzak", color: "#d99a1e", accent: "#2e8b57" },
  }),
  exotic("wanilia", "Wanilia", "szklarnia", {
    days: 12,
    regrow: 6,
    seed: 160,
    sell: 160,
    unlock: { greenhouse: 4 },
    forms: ["laskę wanilii", "laski wanilii", "lasek wanilii"],
    look: { shape: "orchid", color: "#fff6e3", accent: "#4f8a3c" },
  }),
  exotic("pitaja", "Pitaja", "szklarnia", {
    days: 9,
    regrow: 4,
    seed: 110,
    sell: 80,
    unlock: { greenhouse: 2 },
    forms: ["pitaję", "pitaje", "pitai"],
    look: { shape: "cactus", color: "#5ba760", accent: "#ff6f91" },
  }),
  exotic("chili", "Chili", "szklarnia", {
    days: 7,
    regrow: 3,
    seed: 60,
    sell: 40,
    unlock: { greenhouse: 1 },
    forms: ["papryczkę chili", "papryczki chili", "papryczek chili"],
    look: { family: "krzak", color: "#d9303e", accent: "#3fae6a" },
  }),
  exotic("bazylia", "Bazylia", "szklarnia", {
    days: 4,
    regrow: 2,
    seed: 30,
    sell: 20,
    unlock: { greenhouse: 1 },
    forms: ["pęczek bazylii", "pęczki bazylii", "pęczków bazylii"],
    look: { family: "glowka", color: "#3fae6a", accent: "#2e8b57" },
  }),
  exotic("cytryna", "Drzewko cytrynowe", "palma", {
    days: 20,
    regrow: 5,
    seed: 300,
    sell: 60,
    yield: 3,
    unlock: { palm: true },
    forms: ["cytrynę", "cytryny", "cytryn"],
    look: { family: "drzewko", color: "#f4c542", accent: "#2e8b57" },
  }),
  exotic("bananowiec", "Bananowiec", "palma", {
    days: 24,
    regrow: 6,
    seed: 350,
    sell: 80,
    yield: 3,
    unlock: { palm: true },
    forms: ["banana", "banany", "bananów"],
    look: { shape: "palm", color: "#5ba760", accent: "#f4c542" },
  }),

  // ---------- Dom — rośliny ozdobne (rysunki z Sowich Ogrodów) ----------
  house("monstera", "Monstera", {
    days: 10,
    regrow: 5,
    seed: 120,
    sell: 60,
    product: "sadzonka",
    unlock: { rank: 2 },
    forms: ["sadzonkę Monstery", "sadzonki Monstery", "sadzonek Monstery"],
    look: { shape: "monstera", color: "#3fae6a", accent: "#2e7d4f" },
  }),
  house("pilea", "Pilea", {
    days: 8,
    regrow: 4,
    seed: 90,
    sell: 40,
    product: "sadzonka",
    unlock: { rank: 2 },
    forms: ["sadzonkę Pilei", "sadzonki Pilei", "sadzonek Pilei"],
    look: { shape: "coins", color: "#72bd68", accent: "#4f8a3c" },
  }),
  house("paproc", "Paproć", {
    days: 9,
    regrow: 5,
    seed: 100,
    sell: 50,
    product: "sadzonka",
    unlock: { rank: 2 },
    forms: ["sadzonkę Paproci", "sadzonki Paproci", "sadzonek Paproci"],
    look: { shape: "fern", color: "#4b9e72", accent: "#2f6e4f" },
  }),
  house("kaktus", "Kaktus", {
    days: 12,
    regrow: 6,
    seed: 110,
    sell: 55,
    product: "sadzonka",
    unlock: { rank: 2 },
    forms: ["sadzonkę Kaktusa", "sadzonki Kaktusa", "sadzonek Kaktusa"],
    look: { shape: "cactus", color: "#5ba760", accent: "#ff7eb6" },
  }),
  house("storczyk", "Storczyk", {
    days: 14,
    regrow: 6,
    seed: 200,
    sell: 110,
    product: "kwiat",
    unlock: { rank: 3 },
    forms: ["kwiat storczyka", "kwiaty storczyka", "kwiatów storczyka"],
    look: { shape: "orchid", color: "#d96faf", accent: "#4f8a3c" },
  }),
  house("skrzydlokwiat", "Skrzydłokwiat", {
    days: 11,
    regrow: 5,
    seed: 150,
    sell: 70,
    product: "kwiat",
    unlock: { rank: 3 },
    forms: ["kwiat skrzydłokwiatu", "kwiaty skrzydłokwiatu", "kwiatów skrzydłokwiatu"],
    look: { shape: "arrow", color: "#2e6b4a", accent: "#fffaf2" },
  }),
  house("sansewieria", "Sansewieria", {
    days: 10,
    regrow: 6,
    seed: 130,
    sell: 60,
    product: "sadzonka",
    unlock: { rank: 3 },
    forms: ["sadzonkę Sansewierii", "sadzonki Sansewierii", "sadzonek Sansewierii"],
    look: { shape: "rosette", color: "#417b64", accent: "#e8d36a" },
  }),
  house("bonsai", "Bonsai", {
    days: 18,
    regrow: 8,
    seed: 300,
    sell: 160,
    product: "sadzonka",
    unlock: { rank: 4 },
    forms: ["sadzonkę Bonsai", "sadzonki Bonsai", "sadzonek Bonsai"],
    look: { shape: "bonsai", color: "#3f8b5b", accent: "#8b5a2b" },
  }),
  house("fiolek", "Fiołek afrykański", {
    days: 8,
    regrow: 4,
    seed: 100,
    sell: 45,
    product: "kwiat",
    unlock: { rank: 4 },
    forms: ["kwiat fiołka", "kwiaty fiołka", "kwiatów fiołka"],
    look: { shape: "flower", color: "#7f6fd1", accent: "#fffaf2" },
  }),
  house("lotos", "Lotos", {
    days: 12,
    regrow: 5,
    seed: 220,
    sell: 110,
    product: "kwiat",
    unlock: { rank: 4 },
    forms: ["kwiat lotosu", "kwiaty lotosu", "kwiatów lotosu"],
    look: { shape: "lotus", color: "#ff9fb2", accent: "#3fae6a" },
  }),

  // ---------- Styl ulubiony przez gracza: „mrugająca sówka jako kwiat” ----------
  plant("sowiSlonecznik", "Sowi słonecznik", "pole", {
    category: "kwiat",
    seasons: ["lato"],
    days: 9,
    seed: 90,
    sell: 370,
    unlock: { rank: 3 },
    forms: ["Sowi słonecznik", "Sowie słoneczniki", "Sowich słoneczników"],
    look: { family: "sowiSlonecznik", color: "#f4c542", accent: "#b07a52", owl: true },
  }),
  house("sowiStorczyk", "Sowi storczyk", {
    days: 16,
    regrow: 6,
    seed: 400,
    sell: 200,
    product: "kwiat",
    unlock: { rank: 5 },
    forms: ["kwiat Sowiego storczyka", "kwiaty Sowiego storczyka", "kwiatów Sowiego storczyka"],
    look: { shape: "owlOrchid", color: "#c98ad8", accent: "#4f8a3c", owl: true },
  }),
  house("koziLisc", "Kozi liść", {
    days: 12,
    regrow: 5,
    seed: 250,
    sell: 120,
    product: "sadzonka",
    unlock: { rank: 4 },
    forms: ["sadzonkę Koziego liścia", "sadzonki Koziego liścia", "sadzonek Koziego liścia"],
    look: { family: "koziLisc", color: "#8fdcaa", accent: "#fffaf2", owl: true },
  }),
  exotic("humbakowiec", "Humbakowiec", "staw", {
    days: 14,
    regrow: 5,
    seed: 280,
    sell: 160,
    unlock: { pond: true },
    forms: ["liść Humbakowca", "liście Humbakowca", "liści Humbakowca"],
    look: { family: "humbakowiec", color: "#4d9de0", accent: "#dff5fb", owl: true },
  }),
  flower("pisklecePaki", "Pisklęce pąki", ["wiosna", "lato"], {
    days: 8,
    seed: 70,
    sell: 265,
    unlock: { rank: 4 },
    forms: ["Pisklęcy pąk", "Pisklęce pąki", "Pisklęcych pąków"],
    look: { family: "pisklecePaki", color: "#fff6e3", accent: "#f4c542", owl: true },
  }),

  // ---------- Rośliny premium (nasiona za Wypluffki) ----------
  // Kalafior rośnie o każdej porze roku, a po zasadzeniu ma 20% szansy, że wyrośnie z niego Kozi kalafior (SURPRISES
  // niżej; decyzje właściciela z 2026-11-30: „W sklepie będzie tylko jedna pozycja "Kalafior". Jednak po zasadzeniu
  // będzie 20% szansy, że wyrośnie "Kozi Kalafior" zamiast zwykłego kalafiora.”, „"Kalafior" w sklepie ma mieć
  // możliwość wysiania o dowolnej porze roku. Zawsze ma 20% szansy na stanie się "Kozim Kalafiorem".” — to ma być
  // niespodzianka, więc instrukcja gracza i opis w Butiku o tym milczą). `seed` to cena umowna (do opłacalności
  // i opisów) — w Kozim Sklepiku Kalafiora nie ma.
  veg("kalafior", "Kalafior", ALL, {
    days: 6,
    seed: 60,
    sell: 230,
    unlock: { premium: true },
    forms: ["kalafiora", "kalafiory", "kalafiorów"],
    look: { family: "glowka", color: "#fff6e3", accent: "#6fb89a" },
  }),
  // Kozi kalafior: głowa kózki z kalafiorem zamiast czupryny (mruga jak rośliny „sowie”). Własnych nasion nie ma —
  // wyrasta z nasion Kalafiora (`from`), ten sam czas wzrostu, więc do etapu 2 obie rośliny wyglądają tak samo.
  veg("koziKalafior", "Kozi kalafior", ALL, {
    days: 6,
    seed: 60,
    sell: 260,
    unlock: { premium: true },
    from: "kalafior",
    forms: ["Koziego kalafiora", "Kozie kalafiory", "Kozich kalafiorów"],
    look: { family: "koziLisc", color: "#fff6e3", accent: "#fffaf2", owl: true },
  }),

  // ---------- Rośliny od przyjaciół (etap 3, P4b-2c — wyjątkowe nagrody za 10 kwiatków) ----------
  // Kokosowa palemka: 3 nasiona w liście-pocztówce od Henia (rejs po zatoce). Rośnie w palmiarni, 3 kokosy co 6 dni
  // (trochę lepiej niż bananowiec — nagroda). `seed` — cena umowna (do „opłacalności”), nasion nie ma w sklepie.
  exotic("kokosowaPalemka", "Kokosowa palemka", "palma", {
    days: 22,
    regrow: 6,
    seed: 400,
    sell: 90,
    yield: 3,
    unlock: { friend: "henio" },
    forms: ["kokos", "kokosy", "kokosów"],
    look: { family: "palemka", color: "#8a5a3b", accent: "#5cb85f" },
  }),
  // Kryształowy kwiat: sadzonka od Flory; w doniczce w domu co 6 dni daje kwiat (najdroższy kwiat domowy — Flora
  // płaci za kwiaty więcej), a przy co czwartym zbiorze średnio — Różowy kryształ (`bonus`).
  house("krysztalowyKwiat", "Kryształowy kwiat", {
    days: 14,
    regrow: 6,
    seed: 450,
    sell: 240,
    product: "kwiat",
    unlock: { friend: "flora" },
    bonus: { item: "krysztal:rozowy", chance: 0.25 },
    forms: ["Kryształowy kwiat", "Kryształowe kwiaty", "Kryształowych kwiatów"],
    look: { family: "krysztalowyKwiat", color: "#d6efff", accent: "#ffc2e2" },
  }),

  // ---------- Analiza 12, etap R3 — wiosna i zima (prośba z 2026-12-13: „więcej rodzajów roślin do upraw”) ----------
  // Pole — wiosna: szybki Szpinak i Cebula od startu, wieloletni Rabarbar (wiosna i lato) i Szparagi (odrastają).
  veg("szpinak", "Szpinak", ["wiosna"], {
    days: 3,
    seed: 12,
    sell: 36,
    forms: ["pęczek szpinaku", "pęczki szpinaku", "pęczków szpinaku"],
    look: { family: "glowka", color: "#3f8b5b", accent: "#2e6b4a" },
  }),
  veg("cebula", "Cebula", ["wiosna"], {
    days: 5,
    seed: 20,
    sell: 75,
    root: true,
    forms: ["cebulę", "cebule", "cebul"],
    look: { family: "korzen", color: "#e0a14a", accent: "#72bd68" },
  }),
  veg("rabarbar", "Rabarbar", ["wiosna", "lato"], {
    days: 8,
    regrow: 4,
    seed: 70,
    sell: 46,
    zimuje: true,
    unlock: { sold: 50 },
    forms: ["łodygę rabarbaru", "łodygi rabarbaru", "łodyg rabarbaru"],
    look: { family: "krzak", color: "#e0607e", accent: "#4f9a5a" },
  }),
  veg("szparagi", "Szparagi", ["wiosna"], {
    days: 9,
    regrow: 3,
    seed: 90,
    sell: 52,
    zimuje: true,
    unlock: { rank: 2 },
    forms: ["pęczek szparagów", "pęczki szparagów", "pęczków szparagów"],
    look: { family: "kolba", color: "#7cc96a", accent: "#9b6ddb" },
  }),
  // Pole — zima: Roszponka i Rzodkiew zimowa od startu, Por (jesień i zima), Brukselka (3 główki co 3 dni).
  veg("roszponka", "Roszponka", ["zima"], {
    days: 4,
    seed: 15,
    sell: 52,
    zimuje: true,
    forms: ["garść roszponki", "garście roszponki", "garści roszponki"],
    look: { family: "glowka", color: "#5cb85f", accent: "#dff5fb" },
  }),
  veg("rzodkiewZimowa", "Rzodkiew zimowa", ["zima"], {
    days: 5,
    seed: 25,
    sell: 95,
    root: true,
    zimuje: true,
    forms: ["rzodkiew zimową", "rzodkwie zimowe", "rzodkwi zimowych"],
    look: { family: "korzen", color: "#5a4a6e", accent: "#3fae6a" },
  }),
  veg("por", "Por", ["jesien", "zima"], {
    days: 8,
    seed: 45,
    sell: 190,
    zimuje: true,
    unlock: { sold: 60 },
    forms: ["pora", "pory", "porów"],
    look: { family: "kolba", color: "#e8f5d8", accent: "#3f8b5b" },
  }),
  veg("brukselka", "Brukselka", ["zima"], {
    days: 9,
    regrow: 3,
    seed: 80,
    sell: 20,
    yield: 3,
    zimuje: true,
    unlock: { rank: 2 },
    forms: ["garść brukselki", "garście brukselki", "garści brukselki"],
    look: { family: "glowka", color: "#8fd27a", accent: "#3f8b5b" },
  }),
  // Ogród — wiosna i zima: Krokus i Przebiśnieg od startu, Hiacynt po 40 sprzedanych plonach.
  flower("krokus", "Krokus", ["wiosna"], {
    days: 3,
    seed: 15,
    sell: 48,
    forms: ["krokusa", "krokusy", "krokusów"],
    look: { family: "kwiat", color: "#a98ae6", accent: "#f08a24" },
  }),
  flower("hiacynt", "Hiacynt", ["wiosna"], {
    days: 6,
    seed: 35,
    sell: 125,
    unlock: { sold: 40 },
    forms: ["hiacynta", "hiacynty", "hiacyntów"],
    look: { family: "kwiat", color: "#6f8fe6", accent: "#3fae6a" },
  }),
  flower("przebisnieg", "Przebiśnieg", ["zima"], {
    days: 5,
    seed: 25,
    sell: 90,
    zimuje: true,
    forms: ["przebiśnieg", "przebiśniegi", "przebiśniegów"],
    look: { family: "kwiat", color: "#fffaf2", accent: "#6fb89a" },
  }),

  // ---------- Analiza 12, etap R4 — lato i jesień ----------
  // Pole — lato: Fasolka szparagowa od startu (odrasta co 2 dni), Bakłażan, Melon, Borówki (3 garście co 3 dni)
  // i Winogrona (lato i jesień, 3 kiście co 3 dni).
  veg("fasolka", "Fasolka szparagowa", ["lato"], {
    days: 6,
    regrow: 2,
    seed: 45,
    sell: 22,
    forms: ["strączek fasolki", "strączki fasolki", "strączków fasolki"],
    look: { family: "pnacze", color: "#f4d35e", accent: "#3fae6a" },
  }),
  veg("baklazan", "Bakłażan", ["lato"], {
    days: 8,
    regrow: 3,
    seed: 60,
    sell: 40,
    unlock: { sold: 40 },
    forms: ["bakłażana", "bakłażany", "bakłażanów"],
    look: { family: "krzak", color: "#6b3fa0", accent: "#3fae6a" },
  }),
  plant("melon", "Melon", "pole", {
    category: "owoc",
    seasons: ["lato"],
    days: 11,
    seed: 90,
    sell: 400,
    unlock: { rank: 2 },
    forms: ["melona", "melony", "melonów"],
    look: { family: "dynia", color: "#f2d16b", accent: "#3fae6a" },
  }),
  plant("borowki", "Borówki", "pole", {
    category: "owoc",
    seasons: ["lato"],
    days: 9,
    regrow: 3,
    seed: 80,
    sell: 22,
    yield: 3,
    zimuje: true,
    unlock: { rank: 3 },
    forms: ["garść borówek", "garście borówek", "garści borówek"],
    look: { family: "krzak", color: "#4a5fb5", accent: "#4f8a3c" },
  }),
  // Pole — jesień: Pasternak i Kalarepa od startu, Seler po 60 sprzedanych plonach.
  veg("pasternak", "Pasternak", ["jesien"], {
    days: 6,
    seed: 30,
    sell: 120,
    root: true,
    zimuje: true,
    forms: ["pasternak", "pasternaki", "pasternaków"],
    look: { family: "korzen", color: "#f1e3c0", accent: "#72bd68" },
  }),
  veg("kalarepa", "Kalarepa", ["jesien"], {
    days: 5,
    seed: 25,
    sell: 90,
    forms: ["kalarepę", "kalarepy", "kalarep"],
    look: { family: "glowka", color: "#b9e68a", accent: "#6fb89a" },
  }),
  veg("seler", "Seler", ["jesien"], {
    days: 8,
    seed: 45,
    sell: 185,
    root: true,
    unlock: { sold: 60 },
    forms: ["seler", "selery", "selerów"],
    look: { family: "korzen", color: "#e8dcb8", accent: "#3f8b5b" },
  }),
  plant("winogrona", "Winogrona", "pole", {
    category: "owoc",
    seasons: ["lato", "jesien"],
    days: 10,
    regrow: 3,
    seed: 100,
    sell: 26,
    yield: 3,
    zimuje: true,
    unlock: { rank: 3 },
    forms: ["kiść winogron", "kiście winogron", "kiści winogron"],
    look: { family: "pnacze", color: "#8a4fb8", accent: "#4f8a3c" },
  }),
  // Ogród: Malwa (lato) po 60 sprzedanych plonach, Aster (jesień) od startu.
  flower("malwa", "Malwa", ["lato"], {
    days: 7,
    seed: 40,
    sell: 150,
    unlock: { sold: 60 },
    forms: ["malwę", "malwy", "malw"],
    look: { family: "kwiat", color: "#ff8fb8", accent: "#3fae6a" },
  }),
  flower("aster", "Aster", ["jesien"], {
    days: 6,
    seed: 35,
    sell: 128,
    forms: ["aster", "astry", "astrów"],
    look: { family: "kwiat", color: "#9b7be0", accent: "#f4c542" },
  }),

  // ---------- Analiza 12, etap R5 — szklarnia, palmiarnia i dom ----------
  // Szklarnia: Marakuja (pnącze z kwiatem-zegarem), Kiwi (3 owoce co 4 dni), Mango (drzewko) — kolejne poziomy szklarni.
  exotic("marakuja", "Marakuja", "szklarnia", {
    days: 9,
    regrow: 4,
    seed: 120,
    sell: 90,
    unlock: { greenhouse: 3 },
    forms: ["marakuję", "marakuje", "marakui"],
    look: { family: "pnacze", color: "#6b3f7a", accent: "#4f8a3c" },
  }),
  exotic("kiwi", "Kiwi", "szklarnia", {
    days: 10,
    regrow: 4,
    seed: 140,
    sell: 34,
    yield: 3,
    unlock: { greenhouse: 4 },
    forms: ["kiwi", "kiwi", "kiwi"],
    look: { family: "pnacze", color: "#9a7048", accent: "#4f8a3c" },
  }),
  exotic("mango", "Mango", "szklarnia", {
    days: 14,
    regrow: 5,
    seed: 200,
    sell: 130,
    unlock: { greenhouse: 5 },
    forms: ["mango", "mango", "mango"],
    look: { family: "drzewko", color: "#ffb347", accent: "#2e8b57" },
  }),
  // Palmiarnia: Awokado — 3 owoce co 5 dni.
  exotic("awokado", "Awokado", "palma", {
    days: 20,
    regrow: 5,
    seed: 320,
    sell: 62,
    yield: 3,
    unlock: { palm: true },
    forms: ["awokado", "awokado", "awokado"],
    look: { family: "drzewko", color: "#3f6b3a", accent: "#2e8b57" },
  }),
  // Dom (doniczki): Aloes i Drzewko szczęścia dają sadzonki.
  house("aloes", "Aloes", {
    days: 9,
    regrow: 5,
    seed: 110,
    sell: 55,
    product: "sadzonka",
    unlock: { rank: 2 },
    forms: ["sadzonkę Aloesu", "sadzonki Aloesu", "sadzonek Aloesu"],
    look: { family: "rozeta", color: "#7fb88a", accent: "#f08a24" },
  }),
  house("grubosz", "Drzewko szczęścia", {
    days: 12,
    regrow: 6,
    seed: 160,
    sell: 95,
    product: "sadzonka",
    unlock: { rank: 3 },
    forms: ["sadzonkę Drzewka szczęścia", "sadzonki Drzewka szczęścia", "sadzonek Drzewka szczęścia"],
    look: { family: "drzewko", color: "#5cae6a", accent: "#8a6a52" },
  }),

  // ---------- Analiza 12, etap R6 — rośliny niezwykłe (wymyślone, w stylu Sowiego Świata) ----------
  // Kategorie jak u zwykłych roślin (zamówienia, prośby, festyny); `magic` — co robią niezwykłego (rozdz. 4.5).
  flower("swietlikowyDzwonek", "Świetlikowy dzwonek", ["lato", "jesien"], {
    days: 8,
    seed: 70,
    sell: 260,
    unlock: { rank: 3 },
    magic: { kind: "glow", colors: ["#ffe58a"] },
    forms: ["Świetlikowy dzwonek", "Świetlikowe dzwonki", "Świetlikowych dzwonków"],
    look: { family: "kwiat", color: "#a9b8f0", accent: "#ffe58a" },
  }),
  veg("gwiezdnaFasola", "Gwiezdna fasola", ["lato"], {
    days: 8,
    regrow: 3,
    seed: 110,
    sell: 80,
    unlock: { rank: 3 },
    magic: { kind: "glow", colors: ["#fff3a8"] },
    forms: ["strąk Gwiezdnej fasoli", "strąki Gwiezdnej fasoli", "strąków Gwiezdnej fasoli"],
    look: { family: "pnacze", color: "#ffd84d", accent: "#5f8fd0" },
  }),
  flower("sowiPuchowiec", "Sowi puchowiec", ["wiosna"], {
    days: 6,
    seed: 50,
    sell: 190,
    unlock: { rank: 3 },
    magic: { kind: "puch", colors: ["#ffffff", "#c9b8f0"] },
    forms: ["Sowi puchowiec", "Sowie puchowce", "Sowich puchowców"],
    look: { family: "kwiat", color: "#fffaf2", accent: "#f4c542" },
  }),
  veg("teczowaMarchew", "Tęczowa marchew", ["wiosna", "lato"], {
    days: 6,
    seed: 60,
    sell: 200,
    root: true,
    unlock: { rank: 4 },
    magic: { kind: "sparkle", colors: ["#ff6b8a", "#ffb347", "#ffe066", "#7fd67a", "#6fb8f0", "#b48ce0"] },
    forms: ["Tęczową marchew", "Tęczowe marchwie", "Tęczowych marchwi"],
    look: { family: "korzen", color: "#ff9d4d", accent: "#3fae6a" },
  }),
  veg("ksiezycowaDynia", "Księżycowa dynia", ["jesien"], {
    days: 12,
    seed: 120,
    sell: 520,
    unlock: { rank: 4 },
    magic: { kind: "glow", colors: ["#bfe3ff"] },
    forms: ["Księżycową dynię", "Księżycowe dynie", "Księżycowych dyń"],
    look: { family: "dynia", color: "#b8d4f0", accent: "#3f8b3f" },
  }),
  flower("szronowaRoza", "Szronowa róża", ["zima"], {
    days: 9,
    seed: 80,
    sell: 330,
    zimuje: true,
    unlock: { rank: 4 },
    magic: { kind: "sparkle", colors: ["#ffffff", "#bfe3ff", "#e6f7ff"] },
    forms: ["Szronową różę", "Szronowe róże", "Szronowych róż"],
    look: { family: "krzak", color: "#cfeaff", accent: "#5f9fb0" },
  }),
  exotic("chmurkowiec", "Chmurkowiec", "szklarnia", {
    days: 10,
    regrow: 4,
    seed: 180,
    sell: 105,
    unlock: { greenhouse: 5 },
    magic: { kind: "deszcz", silver: 0.3 },
    forms: ["chmurkę z Chmurkowca", "chmurki z Chmurkowca", "chmurek z Chmurkowca"],
    look: { family: "krzak", color: "#f4f8ff", accent: "#5cae6a" },
  }),
  exotic("lampionowiec", "Lampionowiec", "szklarnia", {
    days: 12,
    regrow: 4,
    seed: 220,
    sell: 120,
    unlock: { greenhouse: 6 },
    magic: { kind: "glow", colors: ["#ffb347"] },
    forms: ["lampion z Lampionowca", "lampiony z Lampionowca", "lampionów z Lampionowca"],
    look: { family: "drzewko", color: "#ff9d4d", accent: "#4f8a3c" },
  }),
  // Fantazyjne w stylu mieszkańców Sowiego Świata (prośba właściciela z 2026-12-13: „Świecące albo przypominające kozy,
  // sowy i humbaki”): kozia, sowia i dwie humbacze.
  veg("kozirozek", "Kozirożek", ["lato", "jesien"], {
    days: 9,
    regrow: 3,
    seed: 100,
    sell: 75,
    unlock: { rank: 3 },
    forms: ["strąk Kozirożka", "strąki Kozirożka", "strąków Kozirożka"],
    look: { family: "pnacze", color: "#f1e3c0", accent: "#4f8a3c", owl: true },
  }),
  flower("sowieOczka", "Sowie oczka", ["jesien", "zima"], {
    days: 7,
    seed: 60,
    sell: 225,
    zimuje: true,
    unlock: { rank: 3 },
    magic: { kind: "glow", colors: ["#ffe066"] },
    forms: ["gałązkę Sowich oczek", "gałązki Sowich oczek", "gałązek Sowich oczek"],
    look: { family: "krzak", color: "#ffe066", accent: "#7a5a8a", owl: true },
  }),
  veg("humbaczaTykwa", "Humbacza tykwa", ["lato"], {
    days: 11,
    seed: 100,
    sell: 420,
    unlock: { rank: 4 },
    forms: ["Humbaczą tykwę", "Humbacze tykwy", "Humbaczych tykw"],
    look: { family: "dynia", color: "#6f8fb8", accent: "#3f8b3f" },
  }),
  exotic("liliaHumbaczka", "Lilia humbaczka", "staw", {
    days: 12,
    regrow: 5,
    seed: 260,
    sell: 140,
    unlock: { pond: true },
    magic: { kind: "glow", colors: ["#9fd8ff"] },
    forms: ["kwiat Lilii humbaczki", "kwiaty Lilii humbaczki", "kwiatów Lilii humbaczki"],
    look: { family: "humbakowiec", color: "#ffd0e0", accent: "#4fae7a" },
  }),

  // ---------- Zagroda — rośliny-zwierzątka (etap 4, Z1, Analiza 11, rozdz. 3) ----------
  // Sadzi się je raz, plon wraca co kilka dni (`regrow`); `sell` — niska cena składnika u Henia (bez hitu dnia i wahań —
  // Zagroda ma się opłacać przez kuchnię). Wełnianka czasem daje też kłębek wełny (`bonus`).
  animal("krowka", "Mlecz-krówka", "zagroda", {
    days: 7,
    regrow: 2,
    seed: 400,
    sell: 45,
    product: "Mleko",
    forms: ["butelkę mleka", "butelki mleka", "butelek mleka"],
    look: { family: "zwierzatko", color: "#fffaf2", accent: "#5cb85f" },
  }),
  animal("kurka", "Kurkowy krzaczek", "zagroda", {
    days: 5,
    regrow: 2,
    seed: 350,
    sell: 20,
    yield: 2,
    product: "Jajko",
    forms: ["jajko", "jajka", "jajek"],
    look: { family: "zwierzatko", color: "#fff6e3", accent: "#e8465a" },
  }),
  animal("swinka", "Boczkowiec", "zagroda", {
    days: 9,
    regrow: 4,
    seed: 600,
    sell: 90,
    product: "Boczek",
    forms: ["plaster boczku", "plastry boczku", "plastrów boczku"],
    look: { family: "zwierzatko", color: "#ffb3c7", accent: "#5cb85f" },
  }),
  animal("owieczka", "Wełnianka-owieczka", "zagroda", {
    days: 8,
    regrow: 3,
    seed: 500,
    sell: 60,
    product: "Serek owczy",
    bonus: { item: "welna", chance: 0.35 },
    forms: ["serek owczy", "serki owcze", "serków owczych"],
    look: { family: "zwierzatko", color: "#f7f3ff", accent: "#7a6a8a" },
  }),
  animal("kaczuszka", "Kaczeńczyk", "staw", {
    days: 6,
    regrow: 2,
    seed: 450,
    sell: 35,
    product: "Kacze jajo",
    forms: ["kacze jajo", "kacze jaja", "kaczych jaj"],
    look: { family: "zwierzatko", color: "#ffe066", accent: "#ff9d4d" },
  }),

  // ---------- Kozie odmiany (Analiza 14, etap M3) — NIESPODZIANKA ----------
  // Sześć roślin jak Kozi kalafior: własnych nasion nie mają, wyrastają w 10% siewów zwykłej rośliny (`from`,
  // SURPRISES niżej) — z tym samym miejscem, kategorią, czasem wzrostu, porą roku i „przetrwa zimę” (mróz bez ukrytych
  // wyjątków), a wygląd do 2. etapu też jest ten sam (`look` jak u zwykłej rośliny, od 3. etapu kózka mruga — `owl`).
  // Plon o 12% droższy. `unlock: { surprise: true }` — nigdy nie trafiają do `town.unlocked` (sklep, zamówienia, hit
  // dnia, nasiona od Klementyny i od Wujka). Opis tylko w dokumentacji technicznej i w atlasie — nigdy w README ani
  // w tekstach gry (prośba właściciela z 2026-12-03: „więcej roślinek podobnych do kozy (jak Kozi Kalafior), które mają
  // ok 10% szansy na zastąpienie zwykłej odmiany”).
  veg("koziaRzodkiewka", "Kozia rzodkiewka", ["wiosna"], {
    days: 3,
    seed: 10,
    sell: 32,
    root: true,
    unlock: { surprise: true },
    from: "rzodkiewka",
    forms: ["Kozią rzodkiewkę", "Kozie rzodkiewki", "Kozich rzodkiewek"],
    look: { family: "korzen", color: "#e8465a", accent: "#3fae6a", owl: true },
  }),
  flower("koziTulipan", "Kozi tulipan", ["wiosna"], {
    days: 4,
    seed: 20,
    sell: 72,
    unlock: { surprise: true },
    from: "tulipan",
    forms: ["Koziego tulipana", "Kozie tulipany", "Kozich tulipanów"],
    look: { family: "kwiat", color: "#e8465a", accent: "#3fae6a", owl: true },
  }),
  plant("koziaTruskawka", "Kozia truskawka", "pole", {
    category: "owoc",
    seasons: ["wiosna", "lato"],
    days: 8,
    regrow: 4,
    seed: 60,
    sell: 39,
    zimuje: true,
    unlock: { surprise: true },
    from: "truskawka",
    forms: ["Kozią truskawkę", "Kozie truskawki", "Kozich truskawek"],
    look: { family: "krzak", color: "#e8465a", accent: "#3fae6a", owl: true },
  }),
  plant("koziSlonecznik", "Kozi słonecznik", "pole", {
    category: "kwiat",
    seasons: ["lato"],
    days: 7,
    seed: 45,
    sell: 196,
    unlock: { surprise: true },
    from: "slonecznik",
    forms: ["Kozi słonecznik", "Kozie słoneczniki", "Kozich słoneczników"],
    look: { shape: "sunflower", color: "#f4c542", accent: "#7a4b2a", owl: true },
  }),
  veg("koziaDynia", "Kozia dynia", ["jesien"], {
    days: 10,
    seed: 80,
    sell: 392,
    unlock: { surprise: true },
    from: "dynia",
    forms: ["Kozią dynię", "Kozie dynie", "Kozich dyń"],
    look: { shape: "pumpkin", color: "#f08a24", accent: "#3f8b3f", owl: true },
  }),
  veg("koziaKapusta", "Kozia kapusta", ["jesien"], {
    days: 8,
    seed: 50,
    sell: 235,
    zimuje: true,
    unlock: { surprise: true },
    from: "kapusta",
    forms: ["Kozią kapustę", "Kozie kapusty", "Kozich kapust"],
    look: { family: "glowka", color: "#8fdcaa", accent: "#2e8b57", owl: true },
  }),
]);

const BY_ID = new Map(PLANTS.map((entry) => [entry.id, entry]));

// Niespodzianki przy siewie: z nasion rośliny `id` z szansą `chance` wyrasta `plant` (los z ziarnem przy siewie —
// sim/actions.js, `sow`). Kalafior → Kozi kalafior w 20% siewów (decyzja właściciela z 2026-11-30), sześć kozich
// odmian z etapu M3 (Analiza 14) — w 10% siewów.
export const SURPRISES = Object.freeze({
  kalafior: Object.freeze({ plant: "koziKalafior", chance: 0.2 }),
  rzodkiewka: Object.freeze({ plant: "koziaRzodkiewka", chance: 0.1 }),
  tulipan: Object.freeze({ plant: "koziTulipan", chance: 0.1 }),
  truskawka: Object.freeze({ plant: "koziaTruskawka", chance: 0.1 }),
  slonecznik: Object.freeze({ plant: "koziSlonecznik", chance: 0.1 }),
  dynia: Object.freeze({ plant: "koziaDynia", chance: 0.1 }),
  kapusta: Object.freeze({ plant: "koziaKapusta", chance: 0.1 }),
});

/** Roślina o identyfikatorze `id` albo null. */
export const plantById = (id) => BY_ID.get(id) || null;

/** Czy roślina to roślinka-zwierzątko z Zagrody (etap 4, Z1) — także Kaczeńczyk w akwarium-stawie. */
export const isAnimal = (entry) => entry?.category === "zagroda";
/** Roślinki-zwierzątka, które dają jajka (etap 4, Z4 — licznik `stats.eggs`, osiągnięcie „Sto jajek”). */
export const EGG_LAYERS = Object.freeze(["kurka", "kaczuszka"]);

/** Klucz przedmiotu do posadzenia: nasiona (pole, ogród, szklarnia…) albo sadzonka (dom). */
export const seedKey = (entry) => `${entry.place === "dom" ? "sadzonka" : "nasiona"}:${entry.id}`;

/** Klucz plonu z jakością (1 — ★, 2 — ★★, 3 — ★★★). Rośliny domowe dają sadzonki albo kwiaty. */
export function cropKey(entry, quality = 1) {
  if (entry.place === "dom" && entry.product === "sadzonka") return `sadzonka:${entry.id}`;
  return quality > 1 ? `plon:${entry.id}:${quality}` : `plon:${entry.id}`;
}

/** Czy roślina rośnie w porze roku `season` w miejscu, gdzie pory roku obowiązują. */
export const inSeason = (entry, season) => entry.seasons.includes(season);

/** Widoczny etap wzrostu 0–4 (0 — nasionko, 4 — gotowa). */
export function stageOf(entry, age) {
  if (!entry) return 0;
  if (age >= entry.days) return 4;
  if (age <= 0) return 0;
  return Math.min(3, 1 + Math.floor((age / entry.days) * 3));
}

/** Ile dni wzrostu to jeden widoczny etap (dzik cofa roślinę o tyle). */
export const stageLength = (entry) => Math.max(1, Math.round(entry.days / 4));

/** Zysk z grządki na dzień przy długiej uprawie (rozdz. 14) — do symulatora i testów opłacalności. */
export function profitPerDay(entry) {
  if (entry.regrow) return (entry.sell * entry.yield) / entry.regrow;
  return (entry.sell * entry.yield - entry.seed) / entry.days;
}

/** Rodzaje roślin niezwykłych (pole `magic.kind`, etap R6). */
export const MAGIC_KINDS = Object.freeze(["glow", "sparkle", "puch", "deszcz"]);

/** Sprawdzenie katalogu: zwraca listę błędów (pusta — wszystko w porządku). */
export function validatePlants(list = PLANTS) {
  const errors = [];
  const ids = new Set();
  for (const entry of list) {
    if (ids.has(entry.id)) errors.push(`${entry.id}: powtórzony identyfikator`);
    ids.add(entry.id);
    if (!["pole", "ogrod", "szklarnia", "palma", "staw", "dom", "zagroda"].includes(entry.place)) {
      errors.push(`${entry.id}: nieznane miejsce ${entry.place}`);
    }
    if (!(entry.days > 0)) errors.push(`${entry.id}: dni muszą być > 0`);
    if (entry.regrow !== null && !(entry.regrow > 0)) errors.push(`${entry.id}: zły czas odrastania`);
    if (!(entry.seed > 0) || !(entry.sell > 0) || !(entry.yield >= 1)) errors.push(`${entry.id}: ceny i plon > 0`);
    if ((entry.place === "pole" || entry.place === "ogrod") && !entry.seasons.length) {
      errors.push(`${entry.id}: roślina pola i ogrodu musi mieć porę roku`);
    }
    if (entry.seasons.some((season) => !SEASONS.includes(season))) errors.push(`${entry.id}: zła pora roku`);
    if (entry.place === "dom" && !["sadzonka", "kwiat"].includes(entry.product)) {
      errors.push(`${entry.id}: roślina domowa musi dawać sadzonkę albo kwiat`);
    }
    if (entry.place === "dom" && !entry.regrow) errors.push(`${entry.id}: roślina domowa odrasta`);
    // Roślinki-zwierzątka (etap 4, Z1): odrastają, mają nazwę składnika, nigdy nie mają kozich odmian; w Zagrodzie
    // rosną tylko one.
    if (entry.category === "zagroda") {
      if (!entry.regrow || typeof entry.product !== "string" || !entry.product)
        errors.push(`${entry.id}: roślinka-zwierzątko odrasta i ma nazwę składnika`);
      if (!entry.noSurprise || SURPRISES[entry.id] || entry.from)
        errors.push(`${entry.id}: roślinka-zwierzątko bez kozich odmian`);
      if (!entry.unlock.pen) errors.push(`${entry.id}: roślinka-zwierzątko — sadzonka po zbudowaniu Zagrody`);
    } else if (entry.place === "zagroda") errors.push(`${entry.id}: w Zagrodzie rosną tylko roślinki-zwierzątka`);
    if (!entry.look || (!entry.look.shape && !entry.look.family)) errors.push(`${entry.id}: brak rysunku`);
    if (!Array.isArray(entry.forms) || entry.forms.length !== 3) errors.push(`${entry.id}: trzy formy nazwy`);
    if (entry.from) {
      // Kozia odmiana: wyrasta z nasion zwykłej rośliny, więc ma jej miejsce, czas wzrostu, odrastanie, pory roku
      // i „przetrwa zimę”, a własnych nasion nigdzie nie ma (premium albo `surprise`).
      const base = list.find((other) => other.id === entry.from);
      if (!base) errors.push(`${entry.id}: nieznane „from”`);
      else if (
        base.place !== entry.place ||
        base.days !== entry.days ||
        base.regrow !== entry.regrow ||
        base.zimuje !== entry.zimuje ||
        base.seasons.join() !== entry.seasons.join()
      )
        errors.push(`${entry.id}: kozia odmiana rośnie jak zwykła roślina`);
      if (!entry.unlock.premium && !entry.unlock.surprise)
        errors.push(`${entry.id}: kozia odmiana bez własnych nasion`);
    } else if (entry.unlock.surprise) errors.push(`${entry.id}: niespodzianka bez „from”`);
    if (entry.bonus && !(entry.bonus.chance > 0 && entry.bonus.chance < 1 && entry.bonus.item))
      errors.push(`${entry.id}: zły dodatek przy zbiorze`);
    if (entry.magic) {
      const { kind, colors, silver } = entry.magic;
      if (!MAGIC_KINDS.includes(kind)) errors.push(`${entry.id}: nieznana niezwykłość ${kind}`);
      else if (kind === "deszcz" ? !(silver > 0 && silver < 1) : !colors.length)
        errors.push(`${entry.id}: niezwykłość bez koloru albo szansy`);
    }
    const unlock = entry.unlock;
    const known = ["start", "sold", "rank", "greenhouse", "palm", "pond", "premium", "friend", "pen", "surprise"];
    if (!unlock || Object.keys(unlock).length !== 1 || !known.includes(Object.keys(unlock)[0])) {
      errors.push(`${entry.id}: nieznany warunek odblokowania`);
    }
  }
  return errors;
}
