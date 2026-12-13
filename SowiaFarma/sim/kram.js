// Sowia Farma — kramy wędrownych gości (etap 3, P5b-1; Analiza 9, rozdz. 10.7). Czyste funkcje na stanie.
//
// Co gość ma na kramie (`STALLS` w data/visitors.js), liczy się z ziarnem wizyty (`farma:<seed>:<od>:kram:<gość>`) —
// na dwóch telefonach ten sam towar, a w każdej wizycie trochę inny:
// - Kret Wiesław — `pick` rzeczy z listy rud i kryształów, po `stock` sztuk na wizytę;
// - Borsuk Bazyli — miód (zawsze) i nasiona kwiatów miododajnych tej pory roku (`pick` z listy);
// - Sowa-podróżniczka Aurora — nasiona roślin szklarni, najpierw tych, których Sówka jeszcze nie może kupić w Kozim
//   Sklepiku (cena × `markup`);
// - Świerszcz Fryderyk — koncert raz na wizytę: rośliny na polu i w ogrodzie „rosną z muzyką” (`boost` +1 — najbliższej
//   podlanej nocy rosną o dzień szybciej, jak po kompoście);
// - Sroka Gabrysia — skupuje kryształy i zamkowe skarby drożej niż Flora i targ (× `markup`).
// Do tego (P5b-2) każdy gość sprzedaje swoje ozdoby (data/items.js, `source: "wedrowiec"`, `visitor`, cena `kram`),
// a Gabrysia co wizytę także `decorPick` ozdób innych gości (los z ziarnem `farma:<seed>:<od>:ozdoby:gabrysia`).
// Kupiona ozdoba od razu stoi na swoim miejscu (jak po zakupie w Przytulnym Gniazdku); zmienia się ją w Gniazdku.
// Zniżka dla przyjaciół (P5c-1, list za 4 kwiatki — `znizka-kram`): wszystko na kramie gościa o `percent` taniej
// (pełne Dziupaki, co najmniej 1; w ofercie `full` — cena bez zniżki), a Gabrysia skupuje o `percent` drożej.
//
// Zapis: `state.kram = { from, who, bought: { <klucz>: liczba }, concert }` — co Sówka kupiła w bieżącej wizycie
// (`from` — pierwszy dzień wizyty). Nowa wizyta zaczyna kram od nowa (`kramState`).
import { STALLS, VISITORS } from "../data/visitors.js";
import { DECOR, MINE_ITEMS, itemInfo } from "../data/items.js";
import { inSeason, plantById, seedKey } from "../data/plants.js";
import { createRng } from "../../shared/engine/rng.js";
import { seasonOf } from "../config.js";
import { canAdd, countOf, addTo, takeFrom } from "./bag.js";
import { tilesOf } from "./areas.js";
import { visitFor } from "./visitors.js";

const count = (value) => Math.max(0, Math.floor(Number(value) || 0));
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Pusty kram wizyty `visit`. */
const fresh = (visit) => ({ from: visit.from, who: visit.who, bought: {}, concert: false });

/** Normalizacja pola zapisu `kram` (state.js): zły zapis → null; nieznane pola zostają. */
export function normalizeKram(input) {
  if (!isObject(input) || !Number.isFinite(Number(input.from)) || typeof input.who !== "string") return null;
  const bought = {};
  if (isObject(input.bought))
    for (const [key, value] of Object.entries(input.bought)) if (count(value) > 0) bought[key] = count(value);
  return { ...input, from: count(input.from), bought, concert: input.concert === true };
}

/**
 * Kram gościa, który jest dziś w Sowiogrodzie (w zapisie — do zakupów). Gdy w zapisie jest kram innej wizyty, zaczyna
 * się nowy. → { from, who, bought, concert } albo null (nikogo nie ma).
 */
export function kramState(state) {
  const visit = visitFor(state);
  if (!visit) return null;
  if (!state.kram || state.kram.from !== visit.from || state.kram.who !== visit.who) state.kram = fresh(visit);
  return state.kram;
}

/** Ile Sówka kupiła już rzeczy `key` na kramie bieżącej wizyty (bez zmiany zapisu). */
function boughtNow(state, visit, key) {
  const kram = state.kram;
  if (!kram || kram.from !== visit.from || kram.who !== visit.who) return 0;
  return count(kram.bought?.[key]);
}

/**
 * Zniżka na kramie gościa `who` w procentach (list za 4 kwiatki już przyszedł; goście nie tracą przyjaźni) albo 0.
 */
export function kramPerk(state, who) {
  const reward = VISITORS[who]?.rewards?.[4];
  if (reward?.kind !== "znizka-kram") return 0;
  return (state.friends?.[who]?.got || []).includes(`${who}:4`) ? reward.percent : 0;
}

/** Cena po zniżce `percent` (pełne Dziupaki, co najmniej 1). */
const cheaper = (price, percent) => (percent ? Math.max(1, Math.round((price * (100 - percent)) / 100)) : price);

/** Oferta z ceną po zniżce i `full` (cena bez zniżki), gdy zniżka działa. */
const withPerk = (offer, percent) =>
  percent && offer.price > 0 ? { ...offer, price: cheaper(offer.price, percent), full: offer.price } : offer;

/** Losowanie z ziarnem wizyty. */
const visitRng = (state, visit) => createRng(`farma:${state.seed}:${visit.from}:kram:${visit.who}`);

/** `n` różnych pozycji z listy (los z ziarnem wizyty), w kolejności listy. */
function pickSome(rng, list, n) {
  if (list.length <= n) return [...list];
  const chosen = new Set(rng.shuffle(list.map((_, index) => index)).slice(0, n));
  return list.filter((_, index) => chosen.has(index));
}

/** Ozdoby wędrownych kupców (P5b-2) gościa `who` — w kolejności katalogu. */
export const visitorDecor = (who) =>
  Object.keys(DECOR).filter((key) => DECOR[key].source === "wedrowiec" && DECOR[key].visitor === who);

/**
 * Ozdoby na kramie wizyty: własne gościa, a u Gabrysi także `decorPick` ozdób innych gości (co wizytę inne).
 * → lista kluczy.
 */
export function kramDecor(state, visit) {
  const own = visitorDecor(visit.who);
  const pick = STALLS[visit.who]?.decorPick || 0;
  if (!pick) return own;
  const others = Object.keys(DECOR).filter(
    (key) => DECOR[key].source === "wedrowiec" && DECOR[key].visitor !== visit.who,
  );
  const rng = createRng(`farma:${state.seed}:${visit.from}:ozdoby:${visit.who}`);
  return [...own, ...pickSome(rng, others, pick)];
}

/**
 * Towar na kramie gościa dzisiejszej wizyty. → [{ key, name, price, stock, left, kind: "item" }] (Wiesław, Bazyli,
 * Aurora), [{ kind: "concert", price, done }] (Fryderyk) albo [{ key, name, price, have, kind: "sell" }] (Gabrysia —
 * rzeczy z plecaka, które skupuje), a na końcu ozdoby: [{ key, name, price, kind: "decor", owned, place }]. Pusta
 * lista, gdy nikogo nie ma.
 */
export function kramOffers(state) {
  const visit = visitFor(state);
  if (!visit) return [];
  const percent = kramPerk(state, visit.who);
  const decor = kramDecor(state, visit).map((key) => ({
    key,
    name: DECOR[key].name,
    price: DECOR[key].kram,
    kind: "decor",
    owned: Boolean(state.decor?.owned?.includes(key)),
    place: DECOR[key].place || "dom",
  }));
  // Skup u Gabrysi: zniżka działa odwrotnie — płaci więcej.
  const goods = goodsOf(state, visit).map((offer) =>
    offer.kind === "sell"
      ? percent
        ? { ...offer, price: Math.ceil((offer.price * (100 + percent)) / 100), full: offer.price }
        : offer
      : withPerk(offer, percent),
  );
  return [...goods, ...decor.map((offer) => withPerk(offer, percent))];
}

/** Towar kramu bez ozdób (rzeczy, koncert albo skup). */
function goodsOf(state, visit) {
  const stall = STALLS[visit.who];
  const rng = visitRng(state, visit);
  const item = (key, price, stock) => ({
    key,
    name: itemInfo(key).name,
    price,
    stock,
    left: Math.max(0, stock - boughtNow(state, visit, key)),
    kind: "item",
  });
  if (stall.kind === "rudy")
    return pickSome(rng, stall.goods, stall.pick).map((good) => item(good.key, good.price, good.stock));
  if (stall.kind === "miod") {
    const season = seasonOf(visit.from);
    const flowers = stall.seeds.map(plantById).filter((entry) => entry && inSeason(entry, season));
    return [
      item(stall.honey.key, stall.honey.price, stall.honey.stock),
      ...pickSome(rng, flowers, stall.pick).map((entry) => item(seedKey(entry), entry.seed, stall.stock)),
    ];
  }
  if (stall.kind === "nasiona") {
    // Najpierw nasiona roślin, których Kozi Sklepik jeszcze nie ma; potem (etap R6) torebki roślin niezwykłych.
    const choose = (ids, count) => {
      const plants = ids.map(plantById).filter(Boolean);
      const locked = plants.filter((entry) => !state.town?.unlocked?.includes(entry.id));
      return pickSome(rng, locked.length >= count ? locked : plants, count);
    };
    return [...choose(stall.plants, stall.pick), ...choose(stall.magic || [], stall.magicPick || 0)].map((entry) =>
      item(seedKey(entry), Math.round((entry.seed * stall.markup) / 5) * 5, stall.stock),
    );
  }
  if (stall.kind === "koncert") {
    const kram = state.kram;
    const done = Boolean(kram && kram.from === visit.from && kram.who === visit.who && kram.concert);
    return [{ key: "koncert", name: stall.name, price: stall.price, kind: "concert", done }];
  }
  if (stall.kind === "skup")
    return Object.keys(state.bag || {})
      .filter((key) => countOf(state.bag, key) > 0 && stall.kinds.includes(key.split(":")[0]))
      .filter((key) => MINE_ITEMS[key]?.sell > 0)
      .sort()
      .map((key) => ({
        key,
        name: itemInfo(key).name,
        price: Math.ceil(MINE_ITEMS[key].sell * stall.markup),
        have: countOf(state.bag, key),
        kind: "sell",
      }));
  return [];
}

/** Zakup `n` sztuk rzeczy `key` z kramu. → { ok, key, count, price } albo { ok: false, reason }. */
export function kramBuy(state, key, n = 1) {
  const offer = kramOffers(state).find((entry) => entry.kind === "item" && entry.key === key);
  if (!offer) return { ok: false, reason: "zablokowane" };
  const amount = Math.max(1, Math.floor(n));
  if (offer.left < amount) return { ok: false, reason: "wyprzedane" };
  const price = offer.price * amount;
  if (state.money < price) return { ok: false, reason: "za-malo-dziupakow" };
  if (!canAdd(state, key, amount)) return { ok: false, reason: "pelny" };
  const kram = kramState(state);
  state.money -= price;
  state.stats.spent += price;
  addTo(state.bag, key, amount);
  kram.bought[key] = count(kram.bought[key]) + amount;
  return { ok: true, key, count: amount, price };
}

/**
 * Zakup ozdoby wędrownego kupca (P5b-2): Dziupaki, ozdoba trafia do posiadanych i od razu stoi na swoim miejscu.
 * → { ok, key, price, place } albo { ok: false, reason } (`juz-jest`, `za-malo-dziupakow`, `zablokowane`).
 */
export function kramBuyDecor(state, key) {
  const offer = kramOffers(state).find((entry) => entry.kind === "decor" && entry.key === key);
  if (!offer) return { ok: false, reason: "zablokowane" };
  if (offer.owned) return { ok: false, reason: "juz-jest" };
  if (state.money < offer.price) return { ok: false, reason: "za-malo-dziupakow" };
  state.money -= offer.price;
  state.stats.spent += offer.price;
  state.decor.owned.push(key);
  state.decor[DECOR[key].slot] = key;
  kramState(state);
  return { ok: true, key, price: offer.price, place: offer.place };
}

/** Sprzedaż `n` sztuk rzeczy `key` Gabrysi. → { ok, key, count, money } albo { ok: false, reason }. */
export function kramSell(state, key, n = 1) {
  const offer = kramOffers(state).find((entry) => entry.kind === "sell" && entry.key === key);
  if (!offer) return { ok: false, reason: "zablokowane" };
  const amount = Math.min(offer.have, Math.max(1, Math.floor(n)));
  takeFrom(state.bag, key, amount);
  const money = offer.price * amount;
  state.money += money;
  state.stats.earned += money;
  kramState(state);
  return { ok: true, key, count: amount, money };
}

/** Grządki, którym zagra Fryderyk: rosnące (niedojrzałe) rośliny pola i ogrodu, najwyżej `tiles`, po kolei. */
export function concertTiles(state, tiles = STALLS.fryderyk.tiles) {
  const found = [];
  for (const areaId of ["pole", "ogrod"])
    for (const tile of tilesOf(state.areas?.[areaId])) {
      const entry = plantById(tile.plant);
      if (entry && (tile.age || 0) < entry.days && found.length < tiles) found.push(tile);
    }
  return found;
}

/**
 * Koncert Fryderyka (raz na wizytę): płaci się Dziupakami, a do `tiles` rosnących roślin pola i ogrodu dochodzi
 * `boost` +1 (najbliższej podlanej nocy rosną o dzień szybciej). → { ok, tiles, price } albo { ok: false, reason }.
 */
export function concert(state) {
  const offer = kramOffers(state).find((entry) => entry.kind === "concert");
  if (!offer) return { ok: false, reason: "zablokowane" };
  if (offer.done) return { ok: false, reason: "juz-dzis" };
  const tiles = concertTiles(state);
  if (!tiles.length) return { ok: false, reason: "nic-nie-rosnie" };
  if (state.money < offer.price) return { ok: false, reason: "za-malo-dziupakow" };
  state.money -= offer.price;
  state.stats.spent += offer.price;
  for (const tile of tiles) tile.boost = count(tile.boost) + 1;
  kramState(state).concert = true;
  return { ok: true, tiles: tiles.length, price: offer.price };
}
