// Sowi Butik (Analiza 2, rozdz. 4.2; Analiza 3, E9c — zadanie 9.2): piórka z Sowiej Akademii wydaje się na stroje
// (dawne 8 z misji garderoby i 4 nowe), gatunki sów (tylko wygląd) i dłuższe działanie kózek w grach
// zręcznościowych. Zakupy są w profilu: stroje w `cosmetics.unlocked` (jak nagrody misji), a gatunki, poziom kózek
// i lista zakupów w `profil.shop`. Piórka odejmuje Akademia (`SowieAcademy.spend`).
import {
  DEFAULT_SPECIES,
  SPECIES,
  ghostTransform,
  alchemikTransform,
  cyberpunkTransform,
  czarodziejTransform,
  mistrzTransform,
  noirTransform,
  paletteTransform,
  postapoTransform,
  duszkolapTransform,
  sowiedzminTransform,
  zombieTransform,
  speciesById,
  speciesTransform,
} from "../world/species.js";
import { LOOK_KINDS, itemById, ownedIds, skinColors } from "./wypluffki.js";

export const SHOP_VERSION = 1;

// Ceny strojów w piórkach. Dawne stroje można też nadal zdobyć misją garderoby (zakładka „Sowa”).
export const OUTFIT_PRICES = Object.freeze({
  glasses: 30,
  flowerCrown: 30,
  scarf: 30,
  cap: 35,
  backpack: 35,
  gardenerHat: 40,
  bubbleTrail: 40,
  bowTie: 30,
  beanie: 40,
  headphones: 50,
  crown: 80,
});

// Gatunki: cena w piórkach i najniższy poziom Akademii (Sówka jest od początku).
export const SPECIES_PRICES = Object.freeze({
  puszczyk: { price: 40, level: 1 },
  pojdzka: { price: 50, level: 2 },
  uszatka: { price: 60, level: 3 },
  plomykowka: { price: 70, level: 4 },
  sniezna: { price: 90, level: 5 },
  puchacz: { price: 120, level: 6 },
});

// Dłuższe działanie kózek (Sowia Ucieczka, Sowie Tory, Sowa w Chmurach): poziom → mnożnik czasu i cena.
export const GOAT_LEVELS = Object.freeze([
  { level: 1, factor: 1.2, price: 30 },
  { level: 2, factor: 1.4, price: 60 },
  { level: 3, factor: 1.6, price: 100 },
]);

// Zakup i wybór gatunku zapisują się po tylu ms (a nie po 30 s jak zwykłe zmiany profilu) — uwaga G3: zmiana czekająca
// na zapis mogła przepaść albo zostać cofnięta, zanim doszła do bazy.
export const SAVE_DELAY_MS = 300;

// Tylko napisy z tablicy (zabezpieczenie przed uszkodzonym profilem).
const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);

/** Klucze z dziennika zakupów (`purchases`) o danym rodzaju, np. „species:puszczyk” → „puszczyk”. */
const purchased = (purchases, kind) =>
  Object.keys(purchases)
    .filter((key) => key.startsWith(`${kind}:`))
    .map((key) => key.slice(kind.length + 1));

/**
 * Stan Butiku z profilu (brak → domyślny): { version, species: { owned, selected }, goatLevel, purchases } i pozostałe
 * pola `profil.shop` bez zmian (od W4: `wyglad` — wygląd za Wypluffki, `bank` — ostatnio pokazane doładowanie).
 * Posiadane gatunki i poziom kózek to suma listy w profilu i dziennika zakupów `purchases` (mapa „rodzaj:klucz” →
 * czas): dziennik zapisuje się po jednym kluczu, więc nie gubi zakupów, a tablica `species.owned` zapisuje się w całości
 * — zapis ze strony ze starszym profilem mógł z niej usunąć kupiony gatunek (uwaga G3).
 */
export function shopState(profile = {}) {
  const raw = profile?.shop && typeof profile.shop === "object" ? profile.shop : {};
  const purchases = raw.purchases && typeof raw.purchases === "object" ? { ...raw.purchases } : {};
  const owned = [
    ...new Set(
      [DEFAULT_SPECIES, ...list(raw.species?.owned), ...purchased(purchases, "species")].filter((id) =>
        speciesById(id),
      ),
    ),
  ];
  const selected = owned.includes(raw.species?.selected) ? raw.species.selected : DEFAULT_SPECIES;
  const boughtLevels = purchased(purchases, "goat").map((level) => Math.floor(Number(level)) || 0);
  const goatLevel = Math.max(
    0,
    Math.min(GOAT_LEVELS.length, Math.max(Math.floor(Number(raw.goatLevel) || 0), ...boughtLevels)),
  );
  return { ...raw, version: SHOP_VERSION, species: { owned, selected }, goatLevel, purchases };
}

/** Mnożnik czasu działania kózek z ulepszenia w Butiku (1 bez ulepszenia). */
export function goatTimeFactor(profile = {}) {
  const level = shopState(profile).goatLevel;
  return level ? GOAT_LEVELS[level - 1].factor : 1;
}

/** Wybrany gatunek sowy (identyfikator z shared/world/species.js). */
export const selectedSpecies = (profile = {}) => shopState(profile).species.selected;

/**
 * Wygląd za Wypluffki z profilu (Analiza 7b, rozdz. 12.3): { skorka, slad, glos, taniec } — identyfikator z katalogu
 * Wypluffków albo null. Nieznany identyfikator (np. z nowszej wersji) zostaje w zapisie, a tu daje null. Gry czytają
 * tylko profil (bez portfela); zwrot w panelu admina cofa wybór w Dziupli (`reconcileLooks`).
 */
export function lookState(profile = {}) {
  const raw = profile?.shop?.wyglad && typeof profile.shop.wyglad === "object" ? profile.shop.wyglad : {};
  return Object.fromEntries(LOOK_KINDS.map((kind) => [kind, itemById(raw[kind])?.kind === kind ? raw[kind] : null]));
}

/** Wybór wyglądu za Wypluffki (`id = null` — bez): zapis po 0,3 s jak zakupy. → true, gdy zmieniono. */
export function selectLook(kind, id, { cloud } = {}) {
  if (!LOOK_KINDS.includes(kind) || !cloud?.updateProfile) return false;
  if (id !== null && itemById(id)?.kind !== kind) return false;
  if (lookState(cloud.profile?.())[kind] === id) return false;
  cloud.updateProfile(
    (profile) => {
      const state = shopState(profile);
      state.wyglad = { ...(state.wyglad && typeof state.wyglad === "object" ? state.wyglad : {}), [kind]: id };
      profile.shop = state;
    },
    { delayMs: SAVE_DELAY_MS },
  );
  changed();
  return true;
}

/**
 * Zwrot w panelu admina: wybrany wygląd, którego nie ma już w portfelu, wraca do „bez” (tylko przy znanym portfelu —
 * bez internetu nic się nie zmienia). → lista cofniętych rodzajów.
 */
export function reconcileLooks({ cloud, wallet } = {}) {
  if (!cloud?.bank?.known?.() || !wallet) return [];
  // Skórka z Sowiego Eventu nie jest w portfelu, tylko w profilu — bez profilu wróciłaby tu do „bez”.
  const owned = ownedIds(wallet, cloud.profile?.());
  const looks = lookState(cloud.profile?.());
  return LOOK_KINDS.filter((kind) => looks[kind] && !owned.has(looks[kind]) && selectLook(kind, null, { cloud }));
}

/**
 * Zmiana wyglądu atlasu dla skórki za Wypluffki (`dayKey` — dzień Mitycznego Puchu): „Duszek” (`pattern: "duszek"`) —
 * prześcieradło zamiast tułowia (`ghostTransform`), „Sowa Noir” (`"noir"`) — kapelusz i prochowiec (`noirTransform`),
 * „Sowa Alchemik” (`"alchemik"`) — gogle i peleryna (`alchemikTransform`), „Sowa Czarodziej” (`"czarodziej"`) — szata,
 * okulary, szalik i czapka (`czarodziejTransform`), „Sowa Cyberpunk” (`"cyberpunk"`) — irokez, świecąca opaska i kurtka
 * (`cyberpunkTransform`), „Sowa Postapo” (`"postapo"`) — kurtka bez jednego rękawa (`postapoTransform`), „Sowiedźmin”
 * (`"sowiedzmin"`) — biała kitka, kubraczek z ćwiekami, amulet i dwa miecze (`sowiedzminTransform`), „Sowa Duszkołap”
 * (`"duszkolap"`) — kombinezon, czołówka i odkurzacz (`duszkolapTransform`),
 * „Sowa Zombie” (`"zombie"`) — piżama w paski, opaska do spania i kiełek na głowie (`zombieTransform`),
 * „Sowa Mistrz Gry” (`"mistrz"`) — płaszcz z kapturem i zapinka z kostki k20 (`mistrzTransform`),
 * inne — przekolorowanie części Sówki paletą skórki.
 */
export function skinTransform(skin, dayKey = "") {
  if (skin?.pattern === "duszek") return ghostTransform();
  if (skin?.pattern === "noir") return noirTransform();
  if (skin?.pattern === "alchemik") return alchemikTransform();
  if (skin?.pattern === "czarodziej") return czarodziejTransform();
  if (skin?.pattern === "cyberpunk") return cyberpunkTransform();
  if (skin?.pattern === "postapo") return postapoTransform();
  if (skin?.pattern === "sowiedzmin") return sowiedzminTransform();
  if (skin?.pattern === "duszkolap") return duszkolapTransform();
  if (skin?.pattern === "zombie") return zombieTransform();
  if (skin?.pattern === "mistrz") return mistrzTransform();
  return paletteTransform(skinColors(skin, dayKey));
}

/**
 * Wygląd Sówki dla atlasu: { key, transform } — skórka za Wypluffki (Mityczny Puch: paleta dnia) albo gatunek.
 * `key` zmienia się tylko, gdy trzeba przebudować grafiki.
 */
export function owlLook(profile = {}, now = Date.now()) {
  const skin = itemById(lookState(profile).skorka);
  if (skin) {
    // Dzień jak w zadaniach dnia Sowiej Akademii (UTC — ten sam na każdym telefonie).
    const day = skin.pattern === "mityczny" ? new Date(now).toISOString().slice(0, 10) : "";
    return { key: `skorka:${skin.id}:${day}`, transform: skinTransform(skin, day) };
  }
  const species = selectedSpecies(profile);
  return { key: `species:${species}`, transform: speciesTransform(species) };
}

/**
 * Oferta Butiku dla profilu i migawki Akademii: { feathers, level, outfits, species, goat }.
 * Pozycja: { id ("outfit:glasses" | "species:puszczyk" | "goat:2"), key, label, price, owned, level (wymagany),
 * locked (za niski poziom), affordable }.
 */
export function shopOffer(profile = {}, academy = {}, cosmetics = {}) {
  const state = shopState(profile);
  const feathers = Math.max(0, Number(academy?.feathers) || 0);
  const level = Math.max(1, Number(academy?.level) || 1);
  const unlocked = new Set(list(profile?.cosmetics?.unlocked));
  // Pozycja oferty z wyliczonymi `locked` (za niski poziom) i `affordable` (stać gracza).
  const item = (id, key, label, price, owned, required = 1) => ({
    id,
    key,
    label,
    price,
    owned,
    level: required,
    locked: !owned && level < required,
    affordable: !owned && level >= required && feathers >= price,
  });
  const outfits = Object.entries(OUTFIT_PRICES).map(([key, price]) =>
    item(`outfit:${key}`, key, cosmetics[key]?.label || key, price, unlocked.has(key)),
  );
  const species = SPECIES.map((entry) => {
    const offer = SPECIES_PRICES[entry.id] || { price: 0, level: 1 };
    return {
      ...item(
        `species:${entry.id}`,
        entry.id,
        entry.label,
        offer.price,
        state.species.owned.includes(entry.id),
        offer.level,
      ),
      text: entry.text,
      colors: entry.colors,
      selected: state.species.selected === entry.id,
    };
  });
  const next = GOAT_LEVELS[state.goatLevel] || null;
  const goat = {
    level: state.goatLevel,
    max: GOAT_LEVELS.length,
    factor: goatTimeFactor(profile),
    next: next ? item(`goat:${next.level}`, String(next.level), `Kózki ×${next.factor}`, next.price, false) : null,
  };
  return { feathers, level, outfits, species, goat };
}

/**
 * Zakup: buy(id, { cloud, academy, cosmetics, now }) → { ok: true } albo { ok: false, reason: "owned" | "level" |
 * "feathers" | "unknown" | "offline" }. Piórka odejmuje `academy.spend(cena)`, potem jedna zmiana profilu.
 */
export function buy(id, { cloud, academy, cosmetics = {}, now = () => Date.now() } = {}) {
  if (!cloud?.updateProfile || !academy?.spend || !cloud.isReady?.()) return { ok: false, reason: "offline" };
  const offer = shopOffer(cloud.profile(), academy.snapshot?.(), cosmetics);
  const entry = [...offer.outfits, ...offer.species, ...(offer.goat.next ? [offer.goat.next] : [])].find(
    (item) => item.id === id,
  );
  if (!entry)
    return { ok: false, reason: offer.goat.level >= offer.goat.max && id.startsWith("goat:") ? "owned" : "unknown" };
  if (entry.owned) return { ok: false, reason: "owned" };
  if (entry.locked) return { ok: false, reason: "level" };
  if (!academy.spend(entry.price)) return { ok: false, reason: "feathers" };
  const [kind, key] = id.split(":");
  cloud.updateProfile(
    (profile) => {
      const state = shopState(profile);
      state.purchases[id] = now();
      if (kind === "outfit") {
        profile.cosmetics ||= { unlocked: ["none"], selected: "none" };
        profile.cosmetics.unlocked = [...new Set([...list(profile.cosmetics.unlocked), key])];
      } else if (kind === "species") {
        state.species.owned = [...new Set([...state.species.owned, key])];
        state.species.selected = key;
      } else if (kind === "goat") {
        state.goatLevel = Number(key);
      }
      profile.shop = state;
    },
    { delayMs: SAVE_DELAY_MS },
  );
  changed();
  return { ok: true };
}

/** Wybór posiadanego gatunku (Sówka zawsze). → true, gdy zmieniono. */
export function selectSpecies(id, { cloud } = {}) {
  const state = shopState(cloud?.profile?.());
  if (!state.species.owned.includes(id) || state.species.selected === id || !cloud?.updateProfile) return false;
  cloud.updateProfile(
    (profile) => {
      const next = shopState(profile);
      next.species.selected = id;
      profile.shop = next;
    },
    { delayMs: SAVE_DELAY_MS },
  );
  changed();
  return true;
}

// Zdarzenie okna `sowie:shop-changed` — menu, Dziupla i atlas odświeżają wygląd sowy.
function changed() {
  globalThis.dispatchEvent?.(new CustomEvent("sowie:shop-changed"));
}

// Przeprosiny za błąd zapisu zakupów (uwaga G3, 2026-11-01): profil, w którym przed wdrożeniem poprawki (`before` —
// commit c38cbef na stronie o 18:34 UTC) kupiono gatunek sowy, dostaje raz `feathers` piórek. Nagroda Akademii o stałym
// identyfikatorze — Akademia daje ją tylko raz, a klucz bez daty dnia nie jest przycinany (`trimAwards`).
export const APOLOGY = Object.freeze({
  id: "przeprosiny:butik-2026-11",
  feathers: 50,
  before: Date.UTC(2026, 10, 1, 18, 35),
  title: "Przeprosiny za Sowi Butik",
  detail: "Zakupy w Butiku zapisują się już od razu",
});

/** Czy profilowi należą się przeprosinowe piórka (zakup gatunku sprzed poprawki). */
export function apologyDue(profile = {}) {
  const { purchases } = shopState(profile);
  return Object.entries(purchases).some(
    ([key, at]) => key.startsWith("species:") && Number(at) > 0 && Number(at) < APOLOGY.before,
  );
}

/** Przyznaje przeprosinowe piórka (raz; tylko z zakupem sprzed poprawki). → true, gdy przyznano teraz. */
export function grantApology({ cloud, academy } = {}) {
  if (!academy?.award || !cloud?.isReady?.() || !apologyDue(cloud.profile())) return false;
  if (academy.snapshot?.()?.awards?.[APOLOGY.id]) return false;
  academy.award(APOLOGY.id, 0, APOLOGY.feathers, APOLOGY.title, APOLOGY.detail);
  return true;
}

/**
 * Wygląd sowy w grafikach strony: po wczytaniu chmury, przeładowaniu profilu i zmianie w Butiku atlas dostaje
 * przekolorowanie wybranego gatunku albo skórki za Wypluffki (`owlLook`, `atlas.setTransform`); `onChange()` po
 * przebudowie (np. przerysowanie menu). → funkcja odłączająca.
 */
export function linkSpecies(atlas, { getCloud = () => globalThis.SowieCloud, onChange = () => {} } = {}) {
  let current = `species:${DEFAULT_SPECIES}`;
  let active = true;
  // Przebudowuje atlas, gdy zmienił się wygląd sowy (gatunek albo skórka).
  const apply = () => {
    if (!active) return;
    const look = owlLook(getCloud()?.profile?.());
    if (look.key === current) return;
    current = look.key;
    atlas
      .setTransform(look.transform)
      .then((replaced) => {
        if (replaced && active) onChange(look.key);
      })
      .catch(() => {});
  };
  const cloud = getCloud();
  cloud?.ready?.then(apply);
  cloud?.onProfileReload?.(apply);
  globalThis.addEventListener?.("sowie:shop-changed", apply);
  return () => {
    active = false;
    globalThis.removeEventListener?.("sowie:shop-changed", apply);
  };
}
