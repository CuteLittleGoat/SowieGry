// Sowia Farma — Kuchnia (etap 4, Analiza 10, rozdz. 4): przepisy, dania, składniki ze sklepu i bonusy dań na wyprawie
// („Koszyk na drogę”). Katalog tylko rośnie; identyfikatory przepisów są na zawsze (zapis: `state.kitchen.recipes`,
// klucze dań w plecaku `danie:<id>[:<jakość 2–3>]`).
//
// Składniki przepisu (`items`) to „wybieracze” → liczba sztuk:
// - `plon:<roślina>` — konkretny plon, dowolnej jakości;
// - `kategoria:<kategoria>` — dowolny plon tej kategorii (warzywo, owoc, kwiat, egzotyczna);
// - `kuchnia:<id>` — składnik ze sklepu (mąka, cukier — STAPLES);
// - klucz przedmiotu bez jakości: `miod`, `grzyb:podgrzybek`, `ziele:arnika`…
// Jakość dania = zaokrąglona średnia jakości plonów w daniu (mąka, cukier, miód, grzyby i zioła się nie liczą; bez
// plonów — ★); z miedzianymi garnkami — zaokrąglona w górę (sim/kitchen.js).
//
// `from` — skąd przepis: { start: true } (Zeszyt z przepisami od Wujka Romana), { shop, price } (sklep mieszkańca,
// zniżka przyjaciela działa), { visitor, price } (kram wędrownego gościa), { friend } (nagroda za przyjaźń, Z3).
// `price` — cena dania u Henia (★; ★★ ×1,25, ★★★ ×1,5) ≈ 1,3 × wartość składników (przepisy z „dowolnym plonem
// kategorii” liczone od najtańszego plonu tej kategorii), pełne piątki. `oven` — potrzebny piekarnik (Warsztat).
// `effects` — bonusy na wyprawie (MEAL_EFFECTS), dania z Zagrody (Analiza 11) mają dwa.

// Składniki ze sklepu (Kozi Sklepik, od Kuchni): grupa „Do kuchni” w plecaku; nie na sprzedaż i nie na prezent.
// Kuchnia stoi w domu od trzeciej rozbudowy (pokój „Kuchnia”, `levels.dom` ≥ 2) — tu, a nie w sim/kitchen.js, bo
// sprawdza to też sklep (sim/economy.js: mąka i cukier w Kozim Sklepiku), a kuchnia sama korzysta ze sklepu.
export const KITCHEN_DOM_LEVEL = 2;

export const STAPLES = Object.freeze({
  "kuchnia:maka": Object.freeze({ name: "Mąka", price: 8 }),
  "kuchnia:cukier": Object.freeze({ name: "Cukier", price: 8 }),
});

// Bonusy dań w Koszyku na drogę (Analiza 10, rozdz. 4.6) — wartość dla jakości [★, ★★, ★★★]. Mniejsze niż Iskierki
// wyprawy (przy ★★★ najwyżej tyle co jedna). `unit`: "half" — pół serduszka, "percent" — ułamek (0,1 = +10%),
// "tiles" — kafelki światła, "chance" — szansa na +1 rudy, "levels" — ½ serduszka co tyle poziomów.
export const MEAL_EFFECTS = Object.freeze({
  hp: Object.freeze({ name: "Serduszko", unit: "half", values: Object.freeze([1, 1, 2]) }),
  speed: Object.freeze({ name: "Szybkość", unit: "percent", values: Object.freeze([0.06, 0.1, 0.15]) }),
  damage: Object.freeze({ name: "Siła", unit: "percent", values: Object.freeze([0.06, 0.1, 0.15]) }),
  cooldown: Object.freeze({ name: "Odnowienie", unit: "percent", values: Object.freeze([0.06, 0.1, 0.15]) }),
  chest: Object.freeze({ name: "Skrzynki", unit: "percent", values: Object.freeze([0.06, 0.1, 0.15]) }),
  loot: Object.freeze({ name: "Łupy", unit: "percent", values: Object.freeze([0.06, 0.1, 0.15]) }),
  light: Object.freeze({ name: "Sowie oczy", unit: "tiles", values: Object.freeze([1, 1, 2]) }),
  ore: Object.freeze({ name: "Bogata żyła", unit: "chance", values: Object.freeze([0.25, 0.4, 0.6]) }),
  regen: Object.freeze({ name: "Odpoczynek", unit: "levels", values: Object.freeze([8, 6, 5]) }),
});
export const MEAL_EFFECT_IDS = Object.freeze(Object.keys(MEAL_EFFECTS));

/** Wartość bonusu dania dla jakości 1–3. */
export const effectValue = (effect, quality = 1) =>
  MEAL_EFFECTS[effect]?.values[Math.max(1, Math.min(3, quality || 1)) - 1] ?? 0;

/** Opis bonusu dla gracza: „+½ serduszka”, „+10% szybkości”, „½ serduszka co 6 poziomów”… */
export function effectText(effect, quality = 1) {
  const value = effectValue(effect, quality);
  switch (effect) {
    case "hp":
      return value >= 2 ? `+${value / 2} serduszko` : "+½ serduszka";
    case "speed":
      return `+${Math.round(value * 100)}% szybkości`;
    case "damage":
      return `+${Math.round(value * 100)}% siły`;
    case "cooldown":
      return `umiejętność ${Math.round(value * 100)}% szybciej`;
    case "chest":
      return `+${Math.round(value * 100)}% szans na skrzynki`;
    case "loot":
      return `+${Math.round(value * 100)}% łupów`;
    case "light":
      return `widać o ${value} ${value === 1 ? "kafelek" : "kafelki"} dalej`;
    case "ore":
      return `${Math.round(value * 100)}% szans na +1 rudy z kamienia`;
    case "regen":
      return `½ serduszka co ${value} ${value >= 2 && value <= 4 ? "poziomy" : "poziomów"}`;
    default:
      return "";
  }
}

// Zamówienia na dania na tablicy ogłoszeń (KU5, Analiza 10 rozdz. 4.5): od Rangi `rank`, z szansą `chance` na wolne
// miejsce rano, najwyżej jedno naraz; od Rangi `twoFrom` — 1–2 dania; powód na karteczce z `reasons`.
export const DISH_ORDER = Object.freeze({
  rank: 3,
  chance: 0.4,
  twoFrom: 5,
  reasons: Object.freeze(["na obiad", "na kolację", "na przyjęcie", "na drogę"]),
});

/** Opis wszystkich bonusów dania na wyprawę: „Serduszko: +½ serduszka · Szybkość: +6% szybkości”. */
export const mealEffectsText = (effects, quality = 1) =>
  effects.map((effect) => `${MEAL_EFFECTS[effect].name}: ${effectText(effect, quality)}`).join(" · ");

// Grupy przepisów w arkuszu kuchni i w Książce kucharskiej (kolejność grup).
export const RECIPE_GROUPS = Object.freeze({
  zupy: "Zupy i sałatki",
  placki: "Placki, chleb i zapiekanki",
  ciasta: "Ciasta i słodkości",
  herbatki: "Herbatki i konfitury",
  port: "Przysmaki z portu i z daleka",
  gornicze: "Dania górnicze",
});

const recipe = (id, name, group, items, from, price, effects, options = {}) =>
  Object.freeze({
    id,
    name,
    group,
    items: Object.freeze(items),
    from: Object.freeze(from),
    price,
    effects: Object.freeze(effects),
    oven: Boolean(options.oven),
  });

const start = { start: true };
const kozy = (price) => ({ shop: "kozy", price });
const flora = (price) => ({ shop: "kwiaciarnia", price });
const bartek = (price) => ({ shop: "stolarnia", price });
const ola = (price) => ({ shop: "gniazdko", price });
const henio = (price) => ({ shop: "targ", price });
const bogna = (price) => ({ shop: "kuznia", price });
const kram = (visitor, price) => ({ visitor, price });
const oven = { oven: true };

export const RECIPES = Object.freeze([
  // Zeszyt z przepisami od Wujka Romana (na start, gdy stoi Kuchnia).
  recipe("zupaJarzynowa", "Zupa jarzynowa", "zupy", { "kategoria:warzywo": 3 }, start, 75, ["hp"]),
  recipe("salatkaWiosenna", "Sałatka wiosenna", "zupy", { "plon:salata": 1, "plon:rzodkiewka": 2 }, start, 140, [
    "speed",
  ]),
  // Koza Klementyna (Kozi Sklepik) — zupy i sałatki.
  recipe(
    "zupaDyniowa",
    "Zupa dyniowa",
    "zupy",
    { "plon:dynia": 1, "plon:marchew": 1, "plon:cebula": 1 },
    kozy(300),
    625,
    ["hp"],
  ),
  recipe(
    "kapusniak",
    "Kapuśniak",
    "zupy",
    { "plon:kapusta": 1, "plon:ziemniak": 1, "plon:marchew": 1 },
    kozy(350),
    470,
    ["regen"],
  ),
  recipe("barszcz", "Barszcz", "zupy", { "plon:burak": 2, "plon:czosnek": 1 }, kozy(400), 500, ["cooldown"]),
  recipe(
    "salatkaZimowa",
    "Sałatka zimowa",
    "zupy",
    { "plon:roszponka": 1, "plon:rzodkiewZimowa": 1, "plon:jarmuz": 1 },
    kozy(450),
    385,
    ["speed"],
  ),
  recipe("kremPorowy", "Krem z pora", "zupy", { "plon:por": 1, "plon:ziemniak": 1, "plon:seler": 1 }, kozy(500), 610, [
    "loot",
  ]),
  // Płomykówka Flora (Kwiaciarnia) — herbatki i konfitury.
  recipe("herbatkaLawendowa", "Herbatka lawendowa", "herbatki", { "plon:lawenda": 2, miod: 1 }, flora(400), 440, [
    "cooldown",
  ]),
  recipe(
    "herbatkaGorska",
    "Herbatka górska",
    "herbatki",
    { "ziele:arnika": 1, "ziele:macierzanka": 1, "ziele:szarotka": 1 },
    flora(500),
    30,
    ["regen"],
  ),
  recipe(
    "konfituraTruskawkowa",
    "Konfitura truskawkowa",
    "herbatki",
    { "plon:truskawka": 4, "kuchnia:cukier": 1 },
    flora(450),
    190,
    ["speed"],
  ),
  recipe("konfituraRozana", "Konfitura różana", "herbatki", { "plon:roza": 3, "kuchnia:cukier": 1 }, flora(600), 210, [
    "chest",
  ]),
  // Puchacz Bartek (Stolarnia) — placki, chleb i zapiekanki.
  recipe(
    "plackiZiemniaczane",
    "Placki ziemniaczane",
    "placki",
    { "plon:ziemniak": 3, "plon:cebula": 1 },
    bartek(400),
    470,
    ["damage"],
  ),
  recipe("plackiZCukinii", "Placki z cukinii", "placki", { "plon:cukinia": 3, "kuchnia:maka": 1 }, bartek(300), 85, [
    "hp",
  ]),
  recipe(
    "chlebKukurydziany",
    "Chleb kukurydziany",
    "placki",
    { "plon:kukurydza": 1, "kuchnia:maka": 2 },
    bartek(600),
    370,
    ["hp"],
    oven,
  ),
  recipe(
    "zapiekankaWarzywna",
    "Zapiekanka warzywna",
    "placki",
    { "plon:pomidor": 2, "plon:papryka": 1, "plon:baklazan": 1, "plon:cebula": 1 },
    bartek(700),
    270,
    ["damage"],
    oven,
  ),
  // Uszatka Ola (Przytulne Gniazdko) — ciasta i ciasteczka (piekarnik).
  recipe(
    "ciastoMarchewkowe",
    "Ciasto marchewkowe",
    "ciasta",
    { "plon:marchew": 3, "kuchnia:maka": 1, "kuchnia:cukier": 1 },
    ola(500),
    240,
    ["light"],
    oven,
  ),
  recipe(
    "ciastoDyniowe",
    "Ciasto dyniowe",
    "ciasta",
    { "plon:dynia": 1, "kuchnia:maka": 1, "kuchnia:cukier": 1 },
    ola(700),
    475,
    ["loot"],
    oven,
  ),
  recipe(
    "ciasteczkaWaniliowe",
    "Ciasteczka waniliowe",
    "ciasta",
    { "plon:wanilia": 1, "kuchnia:maka": 2, "kuchnia:cukier": 1 },
    ola(800),
    240,
    ["chest"],
    oven,
  ),
  // Humbak Henio (targ w porcie) — owocowe przysmaki.
  recipe(
    "salatkaOwocowa",
    "Sałatka owocowa",
    "port",
    { "plon:melon": 1, "plon:truskawka": 2, "plon:borowki": 3 },
    henio(700),
    695,
    ["speed"],
  ),
  recipe(
    "koktajlTropikalny",
    "Koktajl tropikalny",
    "port",
    { "plon:ananas": 1, "plon:mango": 1, "plon:bananowiec": 1 },
    henio(900),
    795,
    ["cooldown"],
  ),
  recipe(
    "lemoniadaArbuzowa",
    "Lemoniada arbuzowa",
    "port",
    { "plon:arbuz": 1, "plon:cytryna": 1, "kuchnia:cukier": 1 },
    henio(800),
    710,
    ["regen"],
  ),
  // Koza Bogna (Kuźnia) — dania górnicze.
  recipe(
    "gulaszGornika",
    "Gulasz górnika",
    "gornicze",
    { "plon:ziemniak": 2, "plon:cebula": 1, "plon:papryka": 1, "grzyb:podgrzybek": 1 },
    bogna(800),
    400,
    ["ore"],
  ),
  recipe(
    "zupaZLampek",
    "Zupa z grzybów-lampek",
    "gornicze",
    { "grzyb:kurka-lampka": 2, "grzyb:boczniak-swietlik": 1, "plon:cebula": 1 },
    bogna(600),
    120,
    ["light"],
  ),
  // Kramy wędrownych gości — jeden rzadki przepis u każdego.
  recipe(
    "grzybowaZapiekanka",
    "Grzybowa zapiekanka",
    "placki",
    { "grzyb:prawdziwek": 1, "grzyb:maslak": 1, "grzyb:kurka": 1, "plon:ziemniak": 1, "kuchnia:maka": 1 },
    kram("wieslaw", 900),
    160,
    ["loot"],
    oven,
  ),
  recipe(
    "miodownik",
    "Miodownik",
    "ciasta",
    { miod: 2, "kuchnia:maka": 2, "kuchnia:cukier": 1 },
    kram("bazyli", 700),
    135,
    ["regen"],
    oven,
  ),
  recipe(
    "curryZDalekichStron",
    "Curry z dalekich stron",
    "port",
    { "plon:chili": 2, "plon:bazylia": 1, "plon:pomidor": 1, "plon:cebula": 1 },
    kram("aurora", 1000),
    265,
    ["damage"],
  ),
  recipe(
    "pralinkiKakaowe",
    "Pralinki kakaowe",
    "ciasta",
    { "plon:kakao": 2, "kuchnia:cukier": 1 },
    kram("fryderyk", 900),
    295,
    ["cooldown"],
  ),
  recipe(
    "kandyzowanaZurawina",
    "Kandyzowana żurawina",
    "herbatki",
    { "plon:zurawina": 3, "kuchnia:cukier": 1 },
    kram("gabrysia", 800),
    200,
    ["chest"],
  ),
]);

export const RECIPE_IDS = Object.freeze(RECIPES.map((entry) => entry.id));
const BY_ID = new Map(RECIPES.map((entry) => [entry.id, entry]));

/** Przepis po identyfikatorze (undefined — nie ma takiego). */
export const recipeById = (id) => BY_ID.get(id);

/** Przepisy z Zeszytu Wujka Romana (na start). */
export const START_RECIPES = Object.freeze(RECIPES.filter((entry) => entry.from.start).map((entry) => entry.id));

/** Klucz dania w plecaku dla jakości 1–3 („danie:zupaDyniowa”, „danie:zupaDyniowa:2”). */
export const dishKey = (id, quality = 1) => (quality > 1 ? `danie:${id}:${quality}` : `danie:${id}`);
