// Sowia Farma — stan zapisu (Analiza 8, rozdz. 15.1): stan domyślny nowej farmy, wczytanie z normalizacją (brakujące
// pola dostają wartości domyślne, liczby wracają w granice, NIEZNANE pola z nowszej wersji zostają — zasada „nic nie
// ginie”), podsumowanie do profilu (karta gry, Rekordy, Akademia, Dziupla) i wybór nowszego zapisu z dwóch telefonów.
// W podglądzie (gra spoza rejestru i spoza GAME_IDS — bramka zapisu, Analiza 5, rozdz. 13.1a) stan żyje tylko
// w pamięci strony; zapis w chmurze — etap F9, po publikacji reguł przez właściciela.
import { AREA_IDS, FEATURES, PESTS, SAVE_VERSION, START, calendarOf } from "./config.js";
import { DECOR, DECOR_SLOTS } from "./data/items.js";
import { LAUNDRY_LEVELS } from "./data/laundry.js";
import { isAnimal, plantById, seedKey } from "./data/plants.js";
import { UPGRADE_IDS, maxLevel } from "./data/upgrades.js";
import { slotIndex, syncAreas, tilesOf } from "./sim/areas.js";
import { deliver } from "./sim/bag.js";
import { morning } from "./sim/day.js";
import { friendsSummary, leavesOf, normalizeFriends, restoreUniqueDecor } from "./sim/friends.js";
import { dishesCooked, emptyKitchen, normalizeKitchen } from "./sim/kitchen.js";
import { emptyLaundry, normalizeLaundry, syncLaundry } from "./sim/laundry.js";
import { emptyClinic, normalizeClinic } from "./sim/clinic.js";
import { emptyForest, forestSummary, normalizeForest, restoreAlbumLamp } from "./sim/forest.js";
import { emptyFrost, normalizeFrost } from "./sim/frost.js";
import { emptyLodger, normalizeLodger } from "./sim/lodger.js";
import { normalizeKram } from "./sim/kram.js";
import { normalizeQuests } from "./sim/expansion.js";
import { normalizeAdventure } from "./sim/mine.js";
import { clearPlant } from "./sim/pests.js";
import { rank } from "./sim/economy.js";
import { normalizeTree } from "./sim/tree.js";
import { WEATHER_IDS, forecast, initialWeather } from "./sim/weather.js";
import { count, isObject, strings } from "./sim/normalize.js";

// Prośba przyjaciela z zapisu (etap 3, P4a): osoba, rzecz, liczba, nagroda, termin — inaczej bez prośby.
const validRequest = (request) =>
  isObject(request) &&
  typeof request.id === "string" &&
  typeof request.who === "string" &&
  typeof request.item === "string" &&
  [request.count, request.reward, request.hearts, request.petals, request.day, request.until].every(
    (value) => Number.isFinite(value) && value >= 0,
  );

/** Losowe ziarno nowego zapisu („f-” + 5 znaków) — pogoda i ceny tej farmy. */
export function newSeed(random = Math.random) {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  return `f-${Array.from({ length: 5 }, () => letters[Math.floor(random() * letters.length)]).join("")}`;
}

// Poziomy rozbudowy nowej farmy (wszystkie 0) i puste statystyki.
const emptyLevels = () => Object.fromEntries(UPGRADE_IDS.map((id) => [id, 0]));
const emptyStats = () => ({
  harvested: 0,
  earned: 0,
  spent: 0,
  species: [],
  rainDays: 0,
  soldTotal: 0,
  ordersDone: 0,
  requests: 0,
  sown: 0,
  watered: 0,
  cleared: 0,
  sleeps: 0,
  // Kuchnia (etap 4, KU1): ugotowane dania.
  cooked: 0,
  // Zagroda (etap 4, Z1): zebrane składniki z roślin-zwierzątek i pogłaskania.
  zagroda: 0,
  petted: 0,
  // Zagroda (etap 4, Z4): zebrane jajka — kurze i kacze (osiągnięcie „Sto jajek”).
  eggs: 0,
  // Pralnia pod Bąbelkiem (etap 4, PR1): wydane kosze z praniem.
  washed: 0,
  // Sowie Eventy (Analiza 16): zebrane warzywa i owoce oraz zebrane kwiaty.
  greens: 0,
  flowers: 0,
});
const STAT_COUNTERS = Object.keys(emptyStats()).filter((key) => key !== "species");

/** Stan nowej farmy: dzień 1 wiosny, 50 Dziupaków, 15 nasion rzodkiewki, pole 4 × 4 zarośnięte trawą. */
export function defaultState(seed = newSeed()) {
  const state = {
    version: SAVE_VERSION,
    day: 1,
    seed,
    money: START.money,
    weather: initialWeather(seed),
    levels: emptyLevels(),
    pending: [],
    areas: {},
    can: 10,
    bag: { ...START.gift },
    chest: {},
    box: {},
    // Ozdoby: każdy slot z DECOR_SLOTS (null — brak), łóżko od początku (etap F12 dopisał sloty farmy, szklarni i miasta).
    decor: {
      ...Object.fromEntries(DECOR_SLOTS.map((slot) => [slot, null])),
      spanie: "spanie:lozko",
      owned: ["spanie:lozko"],
    },
    pests: { pigeons: [], boars: null, boarIn: PESTS.firstBoarsIn, shooed: { pigeons: 0, boars: 0 } },
    market: { hit: null },
    town: { hearts: 0, orders: [], nextOrder: 1, unlocked: [], sold: {}, festivals: {}, request: null, requestDay: 0 },
    stats: emptyStats(),
    compost: { scraps: 0, batches: [], ready: 0 },
    forage: [],
    // `bestFirst` — „Najlepsze składniki” w kuchni (etap 4, KU1): najpierw plony ★★★.
    prefs: { autoTool: true, outfit: true, bestFirst: true },
    // Narzędzia za Wypluffki: zostałe użycia ({ id: liczba }) i wyłączone przez gracza (data/items.js, PREMIUM_TOOLS).
    premium: { tools: {}, off: [] },
    owl: { scene: "farma", x: null, y: null },
    features: { ...FEATURES },
    abilities: ["hoot"],
    // Kopalnia (Analiza 9, rozdz. 11): null do pierwszego użycia, potem { mine: { … } } — sim/mine.js.
    adventure: null,
    // Gablota: skamieniałości z kopalni (każda raz).
    fossils: [],
    // Przyjaźnie (etap 3, Analiza 9, rozdz. 10): { <id>: { petals, talk, gift, gifts, known, got, lastGift, best } }
    // — sim/friends.js.
    friends: {},
    // Kram wędrownego gościa (etap P5b-1): co Sówka kupiła w bieżącej wizycie — sim/kram.js; null — jeszcze nic.
    kram: null,
    // Sowie Drzewko (etap P7, Analiza 9, rozdz. 10.6): rozwinięte pąki w kolejności rozwijania — sim/tree.js.
    tree: { buds: [] },
    // Rozbudowa za zadaniem (Analiza 12, etap R1): oddane rzeczy { "pole:9": { "las:szyszka": 12 } } — sim/expansion.js.
    quests: { expansion: {} },
    // Kuchnia (etap 4, KU1 — Analiza 10, rozdz. 6): znane przepisy, ugotowane dania, Zeszyt od Wujka — sim/kitchen.js.
    kitchen: emptyKitchen(),
    // Pralnia pod Bąbelkiem (etap 4, PR1 — Analiza 10, rozdz. 5–6): kosze, maszyny, liczniki — sim/laundry.js.
    pralnia: emptyLaundry(),
    // Przychodnia „Anty-Bul” (2026-12-23): zamknięta do listu Wujka; zabieg dnia, pacjent, pieczątki — sim/clinic.js.
    przychodnia: emptyClinic(),
    // Las za farmą (Analiza 13, etap L1): polany, runo, chochliki, dziki, latarenka, ćmy, kózka — sim/forest.js.
    las: emptyForest(),
    // Mrozy (Analiza 14, M1): dzień listu z ostrzeżeniem i licznik zmarzniętych roślin — sim/frost.js.
    frost: emptyFrost(),
    // Koza Kamerdyner w domu (nagroda eventu „Noc Żywych Warzyw”): wybrana pomoc i dzień powitania — sim/lodger.js.
    lokator: emptyLodger(),
    tutorial: { letters: [], seen: [], goals: [] },
    report: null,
    savedAt: 0,
  };
  syncAreas(state);
  // Monstera Wujka Romana na parapecie (rośnie, trzeba ją podlewać co 2–3 dni).
  const slot = state.areas.dom.slots[slotIndex(state, "dom", "parapet-1")];
  Object.assign(slot, { plant: START.plant, age: 4, harvests: 0, sown: 0, dry: 0 });
  const events = morning(state, { first: true });
  state.report = { day: 1, events, seen: false };
  return state;
}

// Kafelek z zapisu: znany rodzaj podłoża, liczniki jako liczby ≥ 0, roślina i przedmiot tylko jako napis.
function normalizeTile(tile, kinds) {
  const value = isObject(tile) ? { ...tile } : {};
  if (!kinds.includes(value.t)) value.t = kinds[0];
  // Roślinki-zwierzątka (etap 4, Z1): `pet` — dzień pogłaskania, `petDays` ≤ `careDays` — noce opieki. Mrozy
  // (Analiza 14): `cover` — Słomiany kapturek (1).
  for (const key of ["age", "harvests", "wet", "boost", "dry", "sown", "pet", "petDays", "careDays", "cover"]) {
    if (key in value) value[key] = count(value[key]);
  }
  if ("petDays" in value) value.petDays = Math.min(value.petDays, value.careDays || 0);
  if ("cover" in value) {
    if (value.cover && value.plant) value.cover = 1;
    else delete value.cover;
  }
  if (value.plant !== undefined && typeof value.plant !== "string") delete value.plant;
  if (value.plant && value.age === undefined) value.age = 0;
  if (value.obj !== undefined && typeof value.obj !== "string") delete value.obj;
  return value;
}

// Przedmioty z zapisu: tylko dodatnie liczby całkowite (zera i błędne wartości odpadają).
function normalizeItems(items) {
  const result = {};
  for (const [key, value] of Object.entries(isObject(items) ? items : {})) {
    const amount = count(value);
    if (amount > 0) result[key] = amount;
  }
  return result;
}

/**
 * Wczytanie zapisu (obiekt albo JSON). Nieznane pola, rośliny i przedmioty z nowszej wersji zostają (gra je pomija,
 * ale nie kasuje); znane — w granicach; miejsca uprawy dopasowane do poziomów rozbudowy (kafelki zostają na swoich
 * współrzędnych).
 */
export function loadState(input) {
  let raw = input;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }
  if (!isObject(raw) || typeof raw.seed !== "string" || !raw.seed) return defaultState();
  const base = defaultState(raw.seed);
  const levels = { ...base.levels, ...(isObject(raw.levels) ? raw.levels : {}) };
  for (const id of UPGRADE_IDS) levels[id] = Math.min(maxLevel(id), count(levels[id]));
  // Etap 4 (KU3): miedziane garnki z Kuźni (poza UPGRADES — kupuje się je od razu, sim/forge.js) — 0 albo 1.
  levels.garnki = Math.min(1, count(levels.garnki));
  // Etap 4 (PR1): urządzenia pralni (data/laundry.js) — w granicach, tylko gdy są w zapisie.
  for (const [id, max] of Object.entries(LAUNDRY_LEVELS))
    if (id in levels) levels[id] = Math.min(max, count(levels[id]));
  const day = Math.max(1, count(raw.day) || 1);
  const weatherIn = isObject(raw.weather) ? raw.weather : {};
  const valid = (id) => WEATHER_IDS.includes(id);
  const history = (Array.isArray(weatherIn.history) ? weatherIn.history : []).filter(valid);
  const today = valid(weatherIn.today) ? weatherIn.today : history[history.length - 1] || "slonce";
  if (history[history.length - 1] !== today) history.push(today);
  const upcomingIn = (Array.isArray(weatherIn.upcoming) ? weatherIn.upcoming : []).filter(valid);
  const upcoming = upcomingIn.length >= 3 ? upcomingIn : forecast(raw.seed, day, history);
  const areasIn = isObject(raw.areas) ? raw.areas : {};
  const areas = { ...areasIn };
  for (const id of AREA_IDS) {
    const area = isObject(areasIn[id]) ? { ...areasIn[id] } : null;
    if (!area) continue;
    if (Array.isArray(area.tiles))
      area.tiles = area.tiles.map((tile) => normalizeTile(tile, ["trawa", "grzadka", "kamien", "pien", "stol"]));
    if (Array.isArray(area.slots)) {
      area.slots = area.slots
        .filter((slot) => isObject(slot) && typeof slot.id === "string")
        .map((slot) => ({ ...normalizeTile(slot, ["slot"]), id: slot.id }));
    }
    areas[id] = area;
  }
  const pests = isObject(raw.pests) ? raw.pests : {};
  const town = isObject(raw.town) ? raw.town : {};
  const stats = isObject(raw.stats) ? raw.stats : {};
  const decor = isObject(raw.decor) ? raw.decor : {};
  const owned = strings([...(Array.isArray(decor.owned) ? decor.owned : []), "spanie:lozko"]);
  const compost = isObject(raw.compost) ? raw.compost : {};
  const tutorial = isObject(raw.tutorial) ? raw.tutorial : {};
  const state = {
    ...raw,
    version: SAVE_VERSION,
    day,
    seed: raw.seed,
    money: count(raw.money),
    weather: { today, upcoming: upcoming.slice(0, 3), history: history.slice(-14) },
    levels,
    pending: (Array.isArray(raw.pending) ? raw.pending : [])
      .filter((entry) => isObject(entry) && UPGRADE_IDS.includes(entry.id))
      .map((entry) => ({ id: entry.id, level: Math.min(maxLevel(entry.id), Math.max(1, count(entry.level))) })),
    areas,
    can: count(raw.can),
    bag: normalizeItems(raw.bag),
    chest: normalizeItems(raw.chest),
    box: normalizeItems(raw.box),
    decor: {
      ...decor,
      ...Object.fromEntries(
        DECOR_SLOTS.map((slot) => [
          slot,
          DECOR[decor[slot]]?.slot === slot && owned.includes(decor[slot]) ? decor[slot] : null,
        ]),
      ),
      owned,
    },
    pests: {
      ...pests,
      pigeons: (Array.isArray(pests.pigeons) ? pests.pigeons : []).filter(
        (pigeon) => isObject(pigeon) && typeof pigeon.areaId === "string" && Number.isInteger(pigeon.index),
      ),
      boars: isObject(pests.boars) ? { ...pests.boars, count: Math.max(1, count(pests.boars.count)) } : null,
      boarIn: pests.boarIn === null ? null : count(pests.boarIn ?? PESTS.firstBoarsIn),
      shooed: { pigeons: count(pests.shooed?.pigeons), boars: count(pests.shooed?.boars) },
    },
    market: {
      ...(isObject(raw.market) ? raw.market : {}),
      hit: typeof raw.market?.hit === "string" ? raw.market.hit : null,
    },
    town: {
      ...town,
      hearts: count(town.hearts),
      orders: (Array.isArray(town.orders) ? town.orders : []).filter(
        (order) => isObject(order) && typeof order.id === "string",
      ),
      nextOrder: Math.max(1, count(town.nextOrder)),
      unlocked: strings([...(Array.isArray(town.unlocked) ? town.unlocked : []), ...base.town.unlocked]),
      sold: normalizeItems(town.sold),
      // Prośba przyjaciela na tablicy (etap 3, P4a): najwyżej jedna; zły zapis — bez prośby.
      request: validRequest(town.request) ? { ...town.request } : null,
      requestDay: count(town.requestDay),
      // Festyny z odebraną nagrodą: { "rok:pora": true } — tylko wpisy true (etap F8).
      festivals: Object.fromEntries(
        Object.entries(isObject(town.festivals) ? town.festivals : {}).filter(([, value]) => value === true),
      ),
    },
    stats: {
      ...stats,
      ...Object.fromEntries(STAT_COUNTERS.map((key) => [key, count(stats[key])])),
      species: strings(stats.species),
    },
    compost: {
      ...compost,
      scraps: count(compost.scraps),
      batches: (Array.isArray(compost.batches) ? compost.batches : []).map(count),
      ready: count(compost.ready),
    },
    forage: (Array.isArray(raw.forage) ? raw.forage : []).filter(
      (item) => isObject(item) && typeof item.key === "string",
    ),
    prefs: { ...base.prefs, ...(isObject(raw.prefs) ? raw.prefs : {}) },
    premium: {
      ...(isObject(raw.premium) ? raw.premium : {}),
      tools: normalizeItems(raw.premium?.tools),
      off: strings(raw.premium?.off),
    },
    owl: isObject(raw.owl) ? { ...base.owl, ...raw.owl } : base.owl,
    features: { ...FEATURES, ...(isObject(raw.features) ? raw.features : {}) },
    abilities: strings([...(Array.isArray(raw.abilities) ? raw.abilities : []), "hoot"]),
    adventure: normalizeAdventure(raw.adventure),
    fossils: strings(raw.fossils),
    friends: normalizeFriends(raw.friends, day),
    kram: normalizeKram(raw.kram),
    tree: { buds: [] },
    quests: normalizeQuests(raw.quests),
    kitchen: normalizeKitchen(raw.kitchen),
    pralnia: normalizeLaundry(raw.pralnia),
    // Przychodnia „Anty-Bul” (2026-12-23): stary zapis bez `przychodnia` — zamknięta do listu Wujka.
    przychodnia: normalizeClinic(raw.przychodnia),
    // Las za farmą (etap L1): stary zapis bez `las` — Las zamknięty do listu Wujka, album ciem pusty.
    las: normalizeForest(raw.las),
    // Mrozy (Analiza 14, M1): stary zapis bez `frost` — list z ostrzeżeniem jeszcze nie przyszedł, mróz nie działa.
    frost: normalizeFrost(raw.frost),
    // Lokator z eventu: stary zapis bez `lokator` — domyślna pomoc, jeszcze bez powitania.
    lokator: normalizeLodger(raw.lokator),
    // `goals` — zrobione zadania od Wujka Romana (sim/tutorial.js, etap F8).
    tutorial: {
      ...tutorial,
      letters: strings(tutorial.letters),
      seen: strings(tutorial.seen),
      goals: strings(tutorial.goals),
    },
    report: isObject(raw.report) ? raw.report : null,
    savedAt: count(raw.savedAt),
  };
  // W pierwszej wersji walka zawsze wyłączona — nawet gdyby zapis z przyszłości miał ją włączoną (rozdz. 10.5).
  state.features.combat = FEATURES.combat && Boolean(state.features.combat);
  // Mrozy (Analiza 14): flaga zawsze z kodu (stare zapisy mają zapisane `frost: false`); działa dopiero po liście.
  state.features.frost = FEATURES.frost;
  syncAreas(state);
  // Pralnia (etap 4, PR1): miejsca maszyn według poziomów; kosz bez maszyny wraca na ladę.
  syncLaundry(state);
  // Zagroda (etap 4, Z1): roślina spoza Zagrody w Zagrodzie (zły zapis) wraca do plecaka jako nasiono albo sadzonka
  // (pełny plecak — do skrzyni); nic nie ginie. Nieznane rośliny z nowszej wersji zostają.
  for (const tile of tilesOf(state.areas.zagroda)) {
    const entry = plantById(tile.plant);
    if (!entry || entry.place === "zagroda") continue;
    deliver(state, seedKey(plantById(entry.from) || entry), 1);
    clearPlant(tile);
  }
  // Ozdoby z wyjątkowych nagród przyjaźni (P4b-2b), które zginęły z posiadanych, wracają.
  restoreUniqueDecor(state);
  // Lampka z ćmami (Las za farmą, L5): pełny Album ciem, a lampki nie ma w posiadanych (np. inne urządzenie) — wraca.
  restoreAlbumLamp(state);
  // Drzewko po przyjaźniach: nie wyda więcej listków, niż przyszło z progów przyjaźni.
  state.tree = normalizeTree(raw.tree, leavesOf(state));
  return state;
}

/** Podsumowanie do profilu (`profil.records.farma`): karta w Dziupli, Rekordy, Akademia (etap F9). */
export function summaryOf(state) {
  const calendar = calendarOf(state.day);
  const mine = state.adventure?.mine || null;
  const friends = friendsSummary(state);
  const forest = forestSummary(state);
  const homePlants = strings(
    tilesOf(state.areas.dom)
      .map((slot) => slot.plant)
      .filter((id) => plantById(id)),
  );
  return {
    day: state.day,
    season: calendar.season,
    year: calendar.year,
    money: state.money,
    earned: state.stats.earned,
    harvested: state.stats.harvested,
    sold: state.stats.soldTotal || 0,
    species: state.stats.species.filter((id) => plantById(id)).length,
    shooed: state.pests.shooed.pigeons + state.pests.shooed.boars,
    orders: state.stats.ordersDone,
    rank: rank(state),
    homePlants,
    // Kopalnia (K9): rekord kopalni, wyprawy, bossowie wypraw, obronione kózki, przepędzone ćmy i szkodniki,
    // skamieniałości w gablocie — Rekordy i Sowia Akademia.
    mineBest: mine?.best || 0,
    mineRuns: mine?.runs || 0,
    bosses: mine?.bosses || 0,
    goatsSaved: mine?.goatsSaved || 0,
    moths: mine?.mothsShooed || 0,
    fossils: (state.fossils || []).length,
    // Przyjaźnie (etap 3, P1): przyjaciele z 10 kwiatkami, listki do Sowiego Drzewka, płatki i prezenty razem;
    // od P6 — mieszkańcy z co najmniej 6 kwiatkami i dzwoneczki kózek (Sowia Akademia, Dziupla).
    friends: friends.friends,
    leaves: friends.leaves,
    petals: friends.petals,
    gifts: friends.gifts,
    town: friends.town,
    bells: friends.bells,
    // Kuchnia (etap 4, KU5): ugotowane dania razem i różne dania (Rekordy, Sowia Akademia — Kucharka, Szefowa kuchni).
    cooked: count(state.stats.cooked),
    dishes: dishesCooked(state),
    // Zagroda (etap 4, Z4): zebrane składniki, pogłaskania, jajka i różne roślinki-zwierzątka, od których Sówka zebrała
    // składnik (Rekordy, Sowia Akademia — zadanie „Pogłaszcz 3 roślinki”, Zagroda w komplecie, Sto jajek).
    pen: count(state.stats.zagroda),
    petted: count(state.stats.petted),
    eggs: count(state.stats.eggs),
    penSpecies: state.stats.species.filter((id) => isAnimal(plantById(id))).length,
    // Pralnia (etap 4, PR7): wydane kosze, najwięcej koszy w jeden dzień i kosze na ★★★ (Rekordy, Sowia Akademia —
    // zadanie „Wypierz 2 kosze”, Pralnia pod Bąbelkiem, Bąbelkowa mistrzyni).
    washed: count(state.stats.washed),
    washBest: count(state.pralnia?.best),
    goldBaskets: count(state.pralnia?.gold),
    // Las za farmą (L6): zebrane runo, przegonione chochliki, znalezione trufle i ćmy w Albumie ciem (Rekordy, Sowia
    // Akademia — zadanie „Zbierz 8 rzeczy w Lesie”, Leśna zbieraczka, Cisza w Lesie, Album ciem).
    foraged: forest.foraged,
    imps: forest.imps,
    truffles: forest.truffles,
    album: forest.moths,
  };
}

/** Który zapis jest nowszy (dwa telefony — rozdz. 15.1): dalszy dzień, a przy tym samym dniu — późniejszy zapis. */
export function newerOf(local, remote) {
  if (!remote) return "local";
  if (!local) return "remote";
  if (remote.day !== local.day) return remote.day > local.day ? "remote" : "local";
  return (remote.savedAt || 0) > (local.savedAt || 0) ? "remote" : "local";
}
