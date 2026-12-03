// Sowia Farma — katalog kopalni (Analiza 9, etap 2 — walka; etap K1): strefy co 10 poziomów, kamienie i rudy, ćmy,
// pająki i boss Ćma Księżycowa, wydarzenia na poziomach, trzy klasy Sówki, ekwipunek ze Skrzyni górniczej (Kuźnia,
// skrzynie bossa, Sowi Butik), mikstury na pasie i „Iskierki wyprawy” (wzmocnienia na jedną wyprawę — tryb w stylu gier
// rogue-lite, rozdz. 3.6). Zdrowie i obrażenia liczone w POŁÓWKACH serduszka (liczby całkowite: 2 = jedno serduszko).
// Identyfikatory są na zawsze (zapis gry) — nowe tylko dopisujemy. Liczby — „na start”, do strojenia symulatorem.

// Kopalnia otwiera się listem Wujka Romana po pierwszej porze roku (dzień 29) albo od Rangi 2 — co pierwsze (rozdz. 3.1).
export const MINE_OPEN = Object.freeze({ day: 29, rank: 2 });

// Wielkość poziomu (rozdz. 3.3): 11 × 15 kafelków; od poziomu 20 czasem większa jaskinia 15 × 21.
export const LEVEL_SIZE = Object.freeze({ w: 11, h: 15 });
export const BIG_LEVEL = Object.freeze({ w: 15, h: 21, from: 20, chance: 0.3 });

// Strefy co 10 poziomów (rozdz. 3.3): 1–9 Kamienna, 10–19 Kryształowa, … 50–59 Gwiezdna, potem „Kamienna II” itd.
// `rocks` — wagi kamieni strefy (klucze ROCKS). `light` — ile kafelków widzą sowie oczy.
export const ZONES = Object.freeze([
  Object.freeze({
    id: "kamienna",
    name: "Kamienna",
    rocks: Object.freeze({ kamien: 60, miedz: 30, srebro: 5, "krysztal-rozowy": 5 }),
  }),
  Object.freeze({
    id: "krysztalowa",
    name: "Kryształowa",
    rocks: Object.freeze({
      kamien: 40,
      miedz: 18,
      srebro: 15,
      zloto: 4,
      "krysztal-rozowy": 9,
      "krysztal-blekitny": 14,
    }),
  }),
  Object.freeze({
    id: "grzybowa",
    name: "Grzybowa",
    rocks: Object.freeze({ kamien: 45, srebro: 25, miedz: 10, zloto: 10, "krysztal-kozi": 10 }),
  }),
  Object.freeze({
    id: "bursztynowa",
    name: "Bursztynowa",
    rocks: Object.freeze({ kamien: 40, zloto: 20, srebro: 15, "krysztal-blekitny": 10, "krysztal-kozi": 15 }),
  }),
  Object.freeze({
    id: "lodowa",
    name: "Lodowa",
    rocks: Object.freeze({ kamien: 35, zloto: 25, srebro: 15, "krysztal-ksiezycowy": 15, teczowa: 10 }),
  }),
  Object.freeze({
    id: "gwiezdna",
    name: "Gwiezdna",
    rocks: Object.freeze({ kamien: 30, zloto: 20, teczowa: 15, "krysztal-ksiezycowy": 25, "krysztal-kozi": 10 }),
  }),
]);
export const ZONE_LEVELS = 10;

// Kamienie (rozdz. 7.4): `hits` — uderzenia kilofem na starcie (lepszy kilof — mniej), `pick` — najsłabszy kilof, który
// go rozbije (0 — stary kilof Wujka), `drop` — klucz przedmiotu do plecaka (rudy i kryształy po 1 sztuce, „głębiej —
// więcej”: +1 od strefy Grzybowej). Zwykły kamień: czasem bryłka Dziupaków, rzadko skamieniałość albo nasiona.
export const ROCKS = Object.freeze({
  kamien: Object.freeze({ name: "Kamień", hits: 2, pick: 0, drop: null }),
  miedz: Object.freeze({ name: "Kamień z miedzią", hits: 3, pick: 0, drop: "ruda:miedz" }),
  srebro: Object.freeze({ name: "Kamień ze srebrem", hits: 3, pick: 0, drop: "ruda:srebro" }),
  zloto: Object.freeze({ name: "Kamień ze złotem", hits: 4, pick: 1, drop: "ruda:zloto" }),
  teczowa: Object.freeze({ name: "Tęczowy kamień", hits: 4, pick: 2, drop: "ruda:teczowa" }),
  "krysztal-rozowy": Object.freeze({ name: "Różowy kryształ", hits: 3, pick: 0, drop: "krysztal:rozowy" }),
  "krysztal-blekitny": Object.freeze({ name: "Błękitny kryształ", hits: 3, pick: 0, drop: "krysztal:blekitny" }),
  "krysztal-kozi": Object.freeze({ name: "Kozi kryształ", hits: 3, pick: 1, drop: "krysztal:kozi" }),
  "krysztal-ksiezycowy": Object.freeze({ name: "Księżycowy kryształ", hits: 4, pick: 1, drop: "krysztal:ksiezycowy" }),
});
export const ROCK_IDS = Object.freeze(Object.keys(ROCKS));

// Zwykły kamień i skrzynki (rozdz. 7.4): bryłki Dziupaków (niewiele — kopalnia nie zastępuje farmy), skamieniałości
// (do gabloty — każda raz; powtórka zamienia się w kryształ) i nasiona roślin z kopalni (gdy roślina jest już
// w katalogu Farmy — do tego czasu ich nie ma w łupach).
export const PLAIN_DROPS = Object.freeze({ nugget: 0.07, fossil: 0.015, fossilAmber: 0.05, seed: 0.03 });
export const NUGGET = Object.freeze({ min: 2, max: 5 }); // × numer strefy (1, 2, …)

// Kilof (rozdz. 3.1 i 7.2): stary kilof Wujka Romana → miedziany → srebrny → złoty → tęczowy (Kuźnia). Lepszy kilof:
// mniej uderzeń (−1 od srebrnego, −2 od tęczowego, najmniej 1) i twardsze kamienie.
export const PICK_NAMES = Object.freeze([
  "Stary kilof Wujka Romana",
  "Miedziany kilof",
  "Srebrny kilof",
  "Złoty kilof",
  "Tęczowy kilof",
]);

/** Ile uderzeń kilofem poziomu `pick` trzeba na kamień `rockId` (Infinity — za twardy na ten kilof). */
export function rockHits(rockId, pick = 0) {
  const rock = ROCKS[rockId];
  if (!rock) return Infinity;
  if (pick < rock.pick) return Infinity;
  const easier = pick >= 4 ? 2 : pick >= 2 ? 1 : 0;
  return Math.max(1, rock.hits - easier);
}

// Skamieniałości (rozdz. 7.4) — kolekcja do gabloty w domu; każda trafia się raz.
export const FOSSILS = Object.freeze({
  "muszla-humbaka": Object.freeze({ name: "Muszla humbaka" }),
  "odcisk-sowiej-lapki": Object.freeze({ name: "Odcisk sowiej łapki" }),
  "prakoza-w-bursztynie": Object.freeze({ name: "Prakoza w bursztynie", amber: true }),
  "lisc-paproci": Object.freeze({ name: "Liść paproci sprzed lat" }),
  "pioro-w-bursztynie": Object.freeze({ name: "Piórko w bursztynie", amber: true }),
  "slimak-amonit": Object.freeze({ name: "Ślimak-amonit" }),
  "kamienna-szyszka": Object.freeze({ name: "Kamienna szyszka" }),
  "cma-w-bursztynie": Object.freeze({ name: "Ćma w bursztynie", amber: true }),
});
export const FOSSIL_IDS = Object.freeze(Object.keys(FOSSILS));

// Rośliny, które rosną tylko z nasion z kopalni (rozdz. 7.4) — pojawią się w łupach, gdy trafią do katalogu roślin.
export const MINE_SEEDS = Object.freeze(["grzyb-lampka", "krysztalowy-kwiat", "ksiezycowa-paproc", "sowia-rzodkiewka"]);

// Grzyby (strefa Grzybowa i Grzybowy deszcz) — zbierane z podłogi poziomu.
export const MUSHROOMS = Object.freeze(["grzyb:kurka-lampka", "grzyb:boczniak-swietlik", "grzyb:podgrzybek"]);

// Przeciwnicy (rozdz. 4.3–4.5): ćmy (decyzja z 2026-11-30) i pająki (wydarzenie z kózką, strefa Grzybowa). `hp` —
// zdrowie na poziomie 1 (rośnie o 10% na poziom), `damage` — obrażenia w połówkach serduszka (+1 co 15 poziomów),
// `speed` — kafelki na sekundę, `from` — od którego poziomu, `weight` — jak często. Przeciwnicy nie giną: przepędzona
// ćma odlatuje w chmurce pyłku do domu.
export const FOES = Object.freeze({
  pylek: Object.freeze({ name: "Ćma-pyłek", hp: 2, damage: 1, speed: 1.6, from: 1, weight: 50, group: true }),
  lampion: Object.freeze({ name: "Ćma lampionowa", hp: 4, damage: 1, speed: 1, from: 1, weight: 30, dims: true }),
  pancerna: Object.freeze({ name: "Ćma pancerna", hp: 8, damage: 2, speed: 0.6, from: 10, weight: 20, armor: "front" }),
  usypiajaca: Object.freeze({ name: "Ćma usypiająca", hp: 5, damage: 1, speed: 1, from: 20, weight: 15, sleep: 3 }),
  cienia: Object.freeze({ name: "Ćma cienia", hp: 6, damage: 2, speed: 1.2, from: 30, weight: 15, blink: true }),
  pajak: Object.freeze({ name: "Pająk", hp: 2, damage: 1, speed: 0.8, from: 1, weight: 0, goat: true }),
  "zlota-cma": Object.freeze({ name: "Złota ćma", hp: 3, damage: 0, speed: 2.2, from: 3, weight: 0, flees: 20 }),
});
export const MOTH_IDS = Object.freeze(Object.keys(FOES).filter((id) => FOES[id].weight > 0));
export const FOE_GROWTH = 0.1;
// Obrażenia ciem rosną o ½ serduszka co 15 poziomów (strojenie symulatorem; w Analizie na start — co 10).
export const DAMAGE_STEP = 15;
export const MAX_FOES = 12;

// Boss (rozdz. 4.4 i 5.1): Ćma Księżycowa — 60 punktów zdrowia na poziomie 5 (+10% za każdy poziom dalej), trzy fazy
// (zmiana przy 66% i 33%): pyłek, wezwanie ćm-pyłków, szarża. Szansa 40% na poziomach 5, 10, 15…, a po dwóch takich
// poziomach bez bossa — na pewno („licznik pecha”, decyzja z 2026-12-02). Co 3. pokonanie — nowy kolor.
export const BOSS = Object.freeze({
  name: "Ćma Księżycowa",
  hp: 40,
  damage: 2,
  every: 5,
  chance: 0.4,
  pity: 2,
  phases: Object.freeze([0.66, 0.33]),
  summon: Object.freeze({ min: 3, max: 5 }),
  variants: Object.freeze(["Ćma Księżycowa", "Ćma Słoneczna", "Ćma Tęczowa", "Ćma Gwiezdna"]),
});

// Wydarzenia (rozdz. 5): na poziomach od 3. szansa ok. 1 na 3 (nigdy dwa razy z rzędu to samo). `zones` — tylko
// w tych strefach, `weight` — jak często, `spark` — po wydarzeniu Sówka wybiera Iskierkę wyprawy.
export const EVENT_FROM = 3;
export const EVENT_CHANCE = 1 / 3;
export const EVENTS = Object.freeze({
  boss: Object.freeze({ name: "Ćma Księżycowa", text: "Coś wielkiego trzepocze w ciemności…", weight: 0, spark: true }),
  kozka: Object.freeze({
    name: "Obroń kózkę przed pająkami",
    text: "Słychać szelest… pająki!",
    weight: 20,
    seconds: 45,
  }),
  komnata: Object.freeze({ name: "Kryształowa komnata", text: "Wszystko tu lśni!", weight: 10, spark: true }),
  kupiec: Object.freeze({ name: "Wędrowny kupiec — Kret Wiesław", text: "Kret Wiesław rozstawił wózek.", weight: 10 }),
  zrodelko: Object.freeze({
    name: "Źródełko",
    text: "Ciepłe źródełko — łyk leczy serduszka.",
    weight: 10,
    spark: true,
  }),
  golab: Object.freeze({ name: "Zgubiony gołąb pocztowy", text: "Gołąb z listem zabłądził w kopalni.", weight: 8 }),
  zagadka: Object.freeze({ name: "Skrzynia-zagadka", text: "Na ścianie są cztery znaki…", weight: 10 }),
  "zlota-cma": Object.freeze({ name: "Złota ćma", text: "Złota ćma! Szybko, zanim odleci!", weight: 6 }),
  "grzybowy-deszcz": Object.freeze({
    name: "Grzybowy deszcz",
    text: "Z sufitu sypią się świecące grzyby!",
    weight: 12,
    zones: Object.freeze(["grzybowa"]),
  }),
  tunel: Object.freeze({ name: "Zawalony tunel", text: "Drabina za kamieniami — prowadzi niżej!", weight: 8, skip: 2 }),
  ciemny: Object.freeze({ name: "Ciemny poziom", text: "Tu jest bardzo ciemno… ale kamienie dają więcej.", weight: 8 }),
});
export const EVENT_IDS = Object.freeze(Object.keys(EVENTS));

// Skrzynia-zagadka: cztery znaki z rysunku na ścianie.
export const PUZZLE_SYMBOLS = Object.freeze(["ksiezyc", "gwiazda", "lisc", "krysztal"]);

// Wędrowny kupiec Kret Wiesław (rozdz. 5.3, etap K5): za Dziupaki z sakiewki farmy, `limit` sztuk na jedno spotkanie.
// Herbatka trafia do Skrzyni górniczej (i na wolne miejsce pasa — od razu do wypicia), latarka — do Skrzyni
// górniczej (pusta druga ręka klasy, która może ją nosić — od razu w łapce). Rzadkie nasiona z kopalni — gdy ich
// rośliny będą w grze (`MINE_SEEDS` z `plantById`), do łupów wyprawy.
export const MERCHANT = Object.freeze({
  herbatka: Object.freeze({ id: "mikstura:herbatka", price: 60, limit: 3 }),
  latarka: Object.freeze({ id: "reka:latarka", price: 360, limit: 1 }),
  nasiona: Object.freeze({ price: 120, limit: 1 }),
});

// Klasy (rozdz. 4.5 i 6; formy żeńskie — decyzja z 2026-12-02). `hearts` — serduszka, `damage` — mnożnik obrażeń
// broni, `loot` — mnożnik łupów, `chest` — mnożnik szansy na skrzynkę, `ability` i `cooldown` (sekundy; `perLevel` —
// raz na poziom). Strój klasy (`outfit`) Sówka zakłada od razu po wyborze klasy (rozdz. 6.4).
export const CLASSES = Object.freeze({
  wojowniczka: Object.freeze({
    name: "Wojowniczka",
    short: "więcej serduszek",
    hearts: 6,
    damage: 1,
    loot: 1,
    chest: 1,
    ability: "huragan",
    outfit: "helm-garnek",
  }),
  czarodziejka: Object.freeze({
    name: "Czarodziejka",
    short: "mocne gwiazdki z dystansu",
    hearts: 3,
    damage: 1.5,
    loot: 1,
    chest: 1,
    ability: "gwiezdny-deszcz",
    outfit: "czapka-czarodziejki",
  }),
  poszukiwaczka: Object.freeze({
    name: "Poszukiwaczka skarbów",
    short: "więcej nagród · bicz",
    hearts: 4,
    damage: 0.8,
    loot: 1.5,
    chest: 1.25,
    ability: "nosek",
    outfit: "kapelusz-poszukiwaczki",
  }),
});
export const CLASS_IDS = Object.freeze(Object.keys(CLASSES));

export const ABILITIES = Object.freeze({
  huragan: Object.freeze({ name: "Huragan skrzydeł", text: "Atak dookoła Sówki.", cooldown: 12, radius: 1.5 }),
  "gwiezdny-deszcz": Object.freeze({
    name: "Gwiezdny deszcz",
    text: "Sześć gwiazdek w ćmy na ekranie.",
    cooldown: 15,
    stars: 6,
  }),
  nosek: Object.freeze({ name: "Nosek do skarbów", text: "Pokazuje drabinę i skrzynki.", perLevel: 1 }),
});

// Sloty ekwipunku (rozdz. 3.2) i pas z miksturami (3 miejsca).
export const SLOTS = Object.freeze(["bron", "reka", "stroj", "amulet"]);
export const BELT_SIZE = 3;

const ALL = Object.freeze([...CLASS_IDS]);
const W = Object.freeze(["wojowniczka"]);
const C = Object.freeze(["czarodziejka"]);
const P = Object.freeze(["poszukiwaczka"]);
const WP = Object.freeze(["wojowniczka", "poszukiwaczka"]);
const CP = Object.freeze(["czarodziejka", "poszukiwaczka"]);
const TIER_NAMES = Object.freeze(["", "Miedziany", "Srebrny", "Złoty", "Tęczowy"]);
const TIER_ORES = Object.freeze(["", "ruda:miedz", "ruda:srebro", "ruda:zloto", "ruda:teczowa"]);
const TIER_PRICE = Object.freeze([0, 300, 900, 2500, 6000]);
const TIER_ORE_COUNT = Object.freeze([0, 5, 8, 10, 12]);

function weapons() {
  const result = {
    "bron:patyk": { slot: "bron", kind: "miecz", name: "Patyk z gałęzi", classes: WP, power: 1, range: 1, start: true },
    "bron:rozdzka-galazka": {
      slot: "bron",
      kind: "rozdzka",
      name: "Różdżka z gałązki",
      classes: C,
      power: 1,
      range: 4,
      start: true,
    },
    "bron:bicz-skorzany": {
      slot: "bron",
      kind: "bicz",
      name: "Skórzany bicz",
      classes: P,
      power: 1,
      range: 2,
      pull: 3,
      start: true,
    },
  };
  const kinds = [
    ["miecz", "miecz", W, 1, (tier) => `${TIER_NAMES[tier]} miecz`],
    ["rozdzka", "rozdzka", C, 4, (tier) => `${TIER_NAMES[tier].replace(/y$/, "a")} różdżka`],
    ["bicz", "bicz", P, 2, (tier) => `${TIER_NAMES[tier]} bicz`],
  ];
  const suffix = ["", "miedziany", "srebrny", "zloty", "teczowy"];
  for (const [prefix, kind, classes, range, name] of kinds) {
    for (let tier = 1; tier <= 4; tier += 1) {
      result[`bron:${prefix}-${suffix[tier]}`] = {
        slot: "bron",
        kind,
        name: name(tier),
        classes,
        power: tier + 1,
        range,
        ...(kind === "bicz" ? { pull: 3 } : {}),
        tier,
        price: TIER_PRICE[tier],
        ore: { [TIER_ORES[tier]]: TIER_ORE_COUNT[tier] },
      };
    }
  }
  return result;
}

// Ekwipunek kopalni (rozdz. 6.2, 7.2 i 7.3). `classes` — kto może go założyć (rzecz innej klasy jest w Skrzyni
// górniczej wyszarzona — także rzeczy za Wypluffki), `price` i `ore` — Kuźnia (Dziupaki + ruda), `premium` — rzecz
// za Wypluffki na `runs` wypraw albo `hits` uderzeń (Packa na muchy — decyzja z 2026-12-01), `boss` — może wypaść
// ze skrzyni bossa. Działanie: `power` (obrażenia broni), `range` i `pull` (kafelki), `block` (część obrażeń z przodu),
// `hearts` (+serduszka), `cooldown` (krótsze odnowienie), `loot` (+łupy), `light` (+kafelki widzenia).
export const GEAR = Object.freeze(
  Object.fromEntries(
    Object.entries({
      ...weapons(),
      "bron:packa": {
        slot: "bron",
        kind: "packa",
        name: "Packa na muchy",
        classes: WP,
        range: 1,
        premium: "hits",
        hits: 10,
        strength: 3,
      },
      "bron:miecz-swietlika": {
        slot: "bron",
        kind: "miecz",
        name: "Miecz Świetlika",
        classes: W,
        power: 4,
        range: 1,
        light: 2,
        premium: "runs",
        runs: 5,
      },
      "bron:rozdzka-kometa": {
        slot: "bron",
        kind: "rozdzka",
        name: "Różdżka z kometą",
        classes: C,
        power: 4,
        range: 4,
        pierce: 2,
        premium: "runs",
        runs: 5,
      },
      "bron:bicz-kometa": {
        slot: "bron",
        kind: "bicz",
        name: "Bicz z kometą",
        classes: P,
        power: 4,
        range: 2,
        pull: 3,
        pierce: 2,
        premium: "runs",
        runs: 5,
      },
      "reka:tarcza-lisc": {
        slot: "reka",
        name: "Tarcza z liścia",
        classes: W,
        block: 0.25,
        price: 400,
        ore: { "ruda:miedz": 4 },
      },
      "reka:tarcza-kora": {
        slot: "reka",
        name: "Tarcza z kory",
        classes: W,
        block: 0.4,
        price: 1200,
        ore: { "ruda:srebro": 6 },
      },
      "reka:tarcza-krysztal": {
        slot: "reka",
        name: "Tarcza z kryształu",
        classes: W,
        block: 0.55,
        price: 3000,
        ore: { "ruda:zloto": 8, "krysztal:blekitny": 3 },
      },
      "reka:ksiega": {
        slot: "reka",
        name: "Księga zaklęć",
        classes: C,
        stars: 1,
        price: 1200,
        ore: { "krysztal:rozowy": 5 },
      },
      "reka:latarka": { slot: "reka", name: "Latarka", classes: CP, light: 2, price: 300, ore: { "ruda:miedz": 3 } },
      "reka:kompas": { slot: "reka", name: "Kompas", classes: P, compass: true, price: 700, ore: { "ruda:srebro": 3 } },
      "stroj:pancerz-kora": {
        slot: "stroj",
        name: "Pancerz z kory",
        classes: W,
        hearts: 1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:kolczuga": {
        slot: "stroj",
        name: "Kolczuga z łusek",
        classes: W,
        hearts: 2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "stroj:zbroja-krysztalowa": {
        slot: "stroj",
        name: "Zbroja kryształowa",
        classes: W,
        hearts: 3,
        price: 4000,
        ore: { "ruda:zloto": 10, "krysztal:kozi": 3 },
      },
      "stroj:szata-mech": {
        slot: "stroj",
        name: "Szata z mchu",
        classes: C,
        cooldown: 0.1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:szata-pajeczyna": {
        slot: "stroj",
        name: "Szata z pajęczyny",
        classes: C,
        cooldown: 0.2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "stroj:szata-gwiezdna": {
        slot: "stroj",
        name: "Szata gwiezdna",
        classes: C,
        cooldown: 0.3,
        price: 4000,
        ore: { "ruda:zloto": 10, "krysztal:ksiezycowy": 3 },
      },
      "stroj:kamizelka": {
        slot: "stroj",
        name: "Kamizelka z kieszeniami",
        classes: P,
        loot: 0.1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:kamizelka-kieszonki": {
        slot: "stroj",
        name: "Kamizelka z kieszonkami w kieszeniach",
        classes: P,
        loot: 0.2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "amulet:kawowe-ziarenko": {
        slot: "amulet",
        name: "Kawowe ziarenko",
        classes: ALL,
        noSleep: true,
        price: 800,
        ore: { "krysztal:blekitny": 2 },
        boss: true,
      },
      "amulet:piorko": {
        slot: "amulet",
        name: "Piórko",
        classes: ALL,
        speed: 0.2,
        price: 800,
        ore: { "krysztal:rozowy": 2 },
        boss: true,
      },
      "amulet:kozi-dzwoneczek": {
        slot: "amulet",
        name: "Kozi dzwoneczek",
        classes: ALL,
        goat: 2,
        price: 800,
        ore: { "krysztal:kozi": 2 },
        boss: true,
      },
    }).map(([id, entry]) => [id, Object.freeze({ id, ...entry })]),
  ),
);
export const GEAR_IDS = Object.freeze(Object.keys(GEAR));
export const START_GEAR = Object.freeze(GEAR_IDS.filter((id) => GEAR[id].start));

// Mikstury (pas — 3 miejsca; rozdz. 4.1 i 7): herbatka z Kuźni (Dziupaki) i mikstury za Wypluffki (zapasy Sowiego
// Banku, decyzja z 2026-11-29). `heal` — połówki serduszka (Infinity — wszystkie).
export const POTIONS = Object.freeze({
  "mikstura:herbatka": Object.freeze({ name: "Herbatka z rumianku", heal: 2, price: 60 }),
  "mikstura:serduszek": Object.freeze({ name: "Mikstura serduszek", heal: 4, premium: true }),
  "mikstura:wielka": Object.freeze({ name: "Wielka mikstura", heal: Infinity, premium: true }),
});
export const POTION_IDS = Object.freeze(Object.keys(POTIONS));

// Iskierki wyprawy (rozdz. 3.6 — przyjęte 2026-12-02): po bossie, w kryształowej komnacie i przy źródełku Sówka wybiera
// 1 z 3; działają do końca wyprawy i znikają po powrocie. Nie na sprzedaż. `classes` — tylko dla tych klas.
export const SPARK_CHOICES = 3;
export const SPARKS = Object.freeze({
  serduszko: Object.freeze({ name: "Serduszko", text: "+1 serduszko do końca wyprawy.", classes: ALL }),
  sila: Object.freeze({ name: "Siła", text: "Obrażenia +20%.", classes: ALL }),
  ruda: Object.freeze({ name: "Bogata żyła", text: "Kamienie z rudą dają +1 rudy.", classes: ALL }),
  mikstura: Object.freeze({ name: "Słodka mikstura", text: "Mikstury leczą o ½ serduszka więcej.", classes: ALL }),
  skrzydla: Object.freeze({ name: "Lekkie skrzydła", text: "Szybszy lot.", classes: ALL }),
  odnowienie: Object.freeze({ name: "Świeży oddech", text: "Umiejętność odnawia się o 20% szybciej.", classes: ALL }),
  skrzynki: Object.freeze({ name: "Szczęście", text: "Częściej skrzynki.", classes: ALL }),
  oczy: Object.freeze({ name: "Sowie oczy", text: "Widać o 2 kafelki dalej.", classes: ALL }),
  tarcza: Object.freeze({ name: "Twarda skorupka", text: "Pierwszy cios na każdym poziomie nie boli.", classes: W }),
  odbicie: Object.freeze({ name: "Odbita gwiazdka", text: "Gwiazdka odbija się raz od ściany.", classes: C }),
  lasso: Object.freeze({ name: "Długi bicz", text: "Bicz przyciąga łupy z 4 kafelków.", classes: P }),
});
export const SPARK_IDS = Object.freeze(Object.keys(SPARKS));

// Wynik zwykłej skrzynki na poziomie (rozdz. 7.4): szansa na poziom (× mnożnik klasy), 2–4 rudy strefy, czasem
// kryształ albo sakiewka Dziupaków.
export const CHEST = Object.freeze({ chance: 0.2, ore: Object.freeze({ min: 2, max: 4 }), crystal: 0.5, pouch: 0.2 });

// Skrzynia bossa (rozdz. 7.4): 5–8 najlepszej rudy strefy, 2–4 kryształy, sakiewka Dziupaków (40 × numer strefy),
// a do tego rzecz kopalni (amulet, którego Sówka jeszcze nie ma) albo — gdy ma wszystkie — dodatkowe kryształy;
// 30% na skamieniałość.
export const BOSS_CHEST = Object.freeze({
  ore: Object.freeze({ min: 5, max: 8 }),
  crystals: Object.freeze({ min: 2, max: 4 }),
  pouch: 40,
  fossil: 0.3,
});

// Uratowana kózka (rozdz. 5.2): prezent — rzadka ruda albo kozi przysmak; od `helperFrom` uratowanych kózek na wyprawę
// może pójść (szansa `helperChance` przy zejściu) kózka-górniczka, która niesie część łupów — przy omdleniu zostaje
// `helperKeep` łupów zamiast `FAINT_KEEP` (etap K5).
export const GOAT = Object.freeze({ hearts: 3, helperFrom: 5, helperChance: 0.5, helperKeep: 0.75 });

// Omdlenie (rozdz. 3.4, decyzja z 2026-12-02): zostaje połowa łupów z wyprawy (w górę), w Trybie Przytulnym — wszystkie.
export const FAINT_KEEP = 0.5;

/** Strefa poziomu `level` (1, 2, …): { id, name, index, round } — „Kamienna II” od poziomu 60. */
export function zoneOf(level) {
  const block = Math.max(0, Math.floor(Math.max(1, level) / ZONE_LEVELS));
  const zone = ZONES[block % ZONES.length];
  const round = Math.floor(block / ZONES.length) + 1;
  const roman = ["", "", " II", " III", " IV", " V", " VI", " VII", " VIII", " IX", " X"];
  return { ...zone, index: block, round, label: `${zone.name}${roman[round] ?? ` ${round}`}` };
}

/** Zdrowie przeciwnika `kind` na poziomie `level` (Tryb Przytulny — boss ma mniej). */
export function foeHp(kind, level, { cozy = false } = {}) {
  if (kind === "boss") {
    const hp = Math.round(BOSS.hp * (1 + FOE_GROWTH * Math.max(0, level - BOSS.every)));
    return cozy ? Math.round(hp * 0.75) : hp;
  }
  const base = FOES[kind]?.hp ?? 1;
  return Math.max(1, Math.round(base * (1 + FOE_GROWTH * Math.max(0, level - 1))));
}

/** Obrażenia przeciwnika `kind` na poziomie `level` w połówkach serduszka (Tryb Przytulny — mniej, najmniej ½). */
export function foeDamage(kind, level, { cozy = false } = {}) {
  const base = kind === "boss" ? BOSS.damage : (FOES[kind]?.damage ?? 0);
  if (!base) return 0;
  const damage = base + Math.floor(Math.max(1, level) / DAMAGE_STEP);
  return cozy ? Math.max(1, Math.floor(damage / 2)) : damage;
}

/** Czy klasa `cls` może założyć rzecz `id` (broń, strój, amulet; mikstury — każda klasa). */
export function canUse(cls, id) {
  if (POTIONS[id]) return CLASS_IDS.includes(cls);
  return Boolean(GEAR[id]?.classes.includes(cls));
}

/** Nazwa klasy, dla której jest rzecz — do dopisku „Tylko dla …” w Skrzyni górniczej. */
export function onlyFor(id) {
  const classes = GEAR[id]?.classes || [];
  if (!classes.length || classes.length === CLASS_IDS.length) return null;
  const names = { wojowniczka: "Wojowniczki", czarodziejka: "Czarodziejki", poszukiwaczka: "Poszukiwaczki" };
  return `Tylko dla ${classes.map((cls) => names[cls]).join(" i ")}`;
}
