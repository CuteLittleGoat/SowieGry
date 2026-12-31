// Sowi Butik w Sowiej Dziupli (Analiza 7b, rozdz. 5 i 11; etap W4) — jeden sklep, dwie waluty. Za piórka: gatunki
// sów, stroje i dłuższe kózki (shared/meta/shop.js — ta sama logika co w zakładce „Sowa” menu). Za Wypluffki: skórki,
// kostiumy, ślady, głosy, tańce, ozdoby premium Dziupli i rzeczy do gier (shared/meta/wypluffki.js, zapis w banku —
// `cloud.bank`). Każda rzecz ma dokładnie jedną walutę; wszystko to wygląd — poza wyjątkami z decyzji właściciela
// (Analiza 7b, rozdz. 10), np. od 2026-12-01 ruchami do trybu bez końca Sowich Trójek. Rzecz bez gotowej grafiki ma
// naklejkę „Wkrótce” (`isReady`). Parodia, ale bez natręctwa: żadnych okienek w grach — Butik otwiera tylko gracz.
// Od 2026-12-06 wszystkie ikonki Butiku są rysowane (SVG w stylu Sowiego Świata, shared/dziupla/butik-icons.js) —
// bez emoji (uwaga właściciela).
// Rzeczy wielokrotne (`powtarzalny` — zapasy w portfelu, rozdz. 12.5) nigdy nie są „Masz ✓”: kafelek pokazuje,
// ile sztuk jest w zapasie, a przycisk „Kup” zostaje.
//
// `createStore(…)` to wspólna logika kafelków, zakupu i zakładania dla Butiku i Szafy (shared/dziupla/szafa.js), żeby
// nie było dwóch różnych sklepów do utrzymania (rozdz. 5.3).
import { dayKey as utcDayKey } from "../meta/academy.js";
import { GOAT_LEVELS, OUTFIT_PRICES, buy, lookState, selectLook, selectSpecies, shopOffer } from "../meta/shop.js";
import {
  CATALOG,
  DAILY_DISCOUNT,
  EGG,
  KOZI_ADMIN,
  MAX_PENDING,
  RARITY,
  VIP_LEVELS,
  activePromo,
  buyItem,
  dailyOfferId,
  isForSale,
  isReady,
  isRepeatable,
  itemById,
  ownedIds,
  packSize,
  priceFor,
  skinColors,
  stockKey,
  stockLabel,
  stockOf,
  vipLevel,
} from "../meta/wypluffki.js";
import { openModal } from "../ui/modal.js";
import {
  alchemikSwatch,
  cyberpunkSwatch,
  czarodziejSwatch,
  ghostSwatch,
  mistrzSwatch,
  noirSwatch,
  owlSwatch,
  postapoSwatch,
  duszkolapSwatch,
  sowiedzminSwatch,
  zombieSwatch,
} from "../ui/swatch.js";
import { SPECIES } from "../world/species.js";
import { WYPLUFFKA_SVG, vipIcon } from "./art.js";
import { shopIcon, uiIcon } from "./butik-icons.js";
import { REGULAMIN } from "./doladuj.js";
import { normalizeDziupla, placeDecor } from "./state.js";
import { openSheet } from "./sheet.js";

const number = new Intl.NumberFormat("pl-PL");
// Liczba po polsku (bez ujemnych).
const formatNumber = (value) => number.format(Math.max(0, Math.floor(Number(value) || 0)));
// Zamienia znaki specjalne HTML na encje (nazwy rzeczy, notki admina).
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );
// Data i godzina wpisu w wyciągu z konta.
const formatDate = (ms) =>
  Number(ms) > 0
    ? new Date(Number(ms)).toLocaleString("pl-PL", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

// Zakładki Butiku (rozdz. 5.2).
export const SHOP_TABS = Object.freeze([
  { id: "sowka", label: "Sówka" },
  { id: "dziupla", label: "Dziupla" },
  { id: "gry", label: "Gry" },
  { id: "wypluffki", label: "Wypluffki" },
]);

// Filtr kafelków według waluty.
export const SHOP_FILTERS = Object.freeze([
  { id: "wszystko", label: "Wszystko" },
  { id: "piorka", label: "Za piórka", icon: "piorko" },
  { id: "wypluffki", label: "Premium" },
]);

// Działy kafelków: zakładka Butiku, zakładka Szafy (null — tylko w Butiku) i nagłówek.
export const SECTIONS = Object.freeze([
  { id: "gatunki", tab: "sowka", wardrobe: "gatunki", label: "Gatunki sów" },
  { id: "skorki", tab: "sowka", wardrobe: "skorki", label: "Skórki" },
  { id: "stroje", tab: "sowka", wardrobe: "stroje", label: "Stroje" },
  { id: "kostiumy", tab: "sowka", wardrobe: "stroje", label: "Kostiumy" },
  { id: "slady", tab: "sowka", wardrobe: "slad", label: "Ślady" },
  { id: "glosy", tab: "sowka", wardrobe: "glos", label: "Głosy" },
  { id: "tance", tab: "sowka", wardrobe: "taniec", label: "Tańce" },
  { id: "ozdoby", tab: "dziupla", wardrobe: null, label: "Ozdoby premium" },
  { id: "polka", tab: "dziupla", wardrobe: null, label: "Miejsca na półce" },
  { id: "kozki", tab: "gry", wardrobe: null, label: "Kózki" },
  { id: "trojki", tab: "gry", wardrobe: null, label: "Sowie Trójki" },
  { id: "farma", tab: "gry", wardrobe: null, label: "Sowia Farma" },
  { id: "kopalnia", tab: "gry", wardrobe: null, label: "Sowia Farma · Kopalnia" },
]);
const SECTION_OF_KIND = Object.freeze({
  skorka: "skorki",
  stroj: "kostiumy",
  slad: "slady",
  glos: "glosy",
  taniec: "tance",
  trojki: "trojki",
  farma: "farma",
});

// Komunikaty powodów odmowy zakupu.
export const BUY_REASONS = Object.freeze({
  owned: "Masz już tę rzecz.",
  level: "Ta rzecz odblokuje się na wyższym poziomie Sowiej Akademii.",
  feathers: "Za mało piórek. Piórka zdobywasz za zadania dnia i tygodnia oraz osiągnięcia.",
  saldo: "Za mało Wypluffków.",
  offline: "Sowi Bank jest offline — spróbuj, gdy wróci zasięg.",
  "brak-portfela": `Sowi Bank nie ma jeszcze Twojego konta. Poproś ${KOZI_ADMIN.kogo} o założenie konta.`,
  wkrotce: "Ta rzecz będzie w Butiku wkrótce.",
  zapas: "W zapasie nie ma już tylu sztuk.",
  niedostepne: "Tej rzeczy nie ma w sprzedaży.",
  unknown: "Nie ma takiej rzeczy.",
  blad: "Coś poszło nie tak w Sowim Banku. Spróbuj jeszcze raz.",
});

export const KANTOR =
  "Kantor Sowiego Banku: Wypluffki → piórka — nieczynne. Piórka → Wypluffki — nieczynne. Sowa ma zasady.";

// Rodzaje wpisów w wyciągu z konta (`wypluffki_historia`).
export const HISTORY_KINDS = Object.freeze({
  doladowanie: "Doładowanie",
  korekta: "Korekta",
  zwrot: "Zwrot",
  zakup: "Zakup",
});

// Dopisek pod działami zakładki „Dziupla”: ozdoby za granie i za piórka są w Dekoratorze (od etapu D4; dawniej
// „(wkrótce)” — poprawka z audytu A1d, 2026-12-20).
export const DZIUPLA_TAB_NOTE =
  "Ozdoby za granie i za piórka wybierzesz w Dekoratorze Dziupli (przycisk „Dekoruj” na dolnym pasku).";

/** Czas do końca oferty dnia (północ UTC — dzień jak w zadaniach dnia Akademii) jako „GG:MM:SS”. */
export function offerCountdown(nowMs = Date.now()) {
  const day = 86_400_000;
  const left = Math.max(0, day - (nowMs % day));
  const total = Math.ceil(left / 1000);
  // Dwie cyfry („07”).
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

// Tablica albo pusta tablica (zabezpieczenie przed uszkodzonym zapisem).
const pieces = (value) => (Array.isArray(value) ? value : []);

/**
 * Kafelki sklepu (czysta funkcja — dane do Butiku i Szafy): { profile, academy (migawka Akademii), wallet (portfel
 * albo null), cosmetics (SowiePlatform.COSMETICS), dayKey, nowMs, games } → lista { id, section, currency ("piorka" |
 * "wypluffki"), label, text, price, base, rabat, rarity, owned, selected, wearable, ready, locked, level, affordable,
 * missing, colors, icon, slot }. Rzeczy tylko z pakietu albo VIP — tylko gdy gracz je ma.
 */
export function shopTiles({
  profile = {},
  academy = {},
  wallet = null,
  cosmetics = {},
  dayKey = "",
  nowMs = Date.now(),
  games = [],
} = {}) {
  const offer = shopOffer(profile, academy, cosmetics);
  const owned = ownedIds(wallet, profile);
  const looks = lookState(profile);
  const placed = normalizeDziupla(profile?.dziupla).placed;
  const saldo = wallet ? wallet.saldo : 0;
  const selectedOutfit = profile?.cosmetics?.selected || "none";
  const tiles = [];

  for (const item of offer.species) {
    const species = SPECIES.find((entry) => entry.id === item.key);
    tiles.push({
      ...item,
      section: "gatunki",
      currency: "piorka",
      base: item.price,
      rabat: null,
      rarity: null,
      wearable: true,
      ready: true,
      missing: item.owned ? 0 : Math.max(0, item.price - offer.feathers),
      colors: species?.colors,
    });
  }
  // Stroje: wszystkie z Garderoby (domyślne, z misji i za piórka).
  const unlocked = new Set(pieces(profile?.cosmetics?.unlocked).concat("none"));
  for (const [key, entry] of Object.entries(cosmetics)) {
    const price = OUTFIT_PRICES[key] || 0;
    const isOwned = unlocked.has(key);
    tiles.push({
      id: `outfit:${key}`,
      key,
      section: "stroje",
      currency: "piorka",
      label: entry.label,
      text: key === "none" ? "Sówka bez dodatku." : "Sowa nosi go we wszystkich grach.",
      price,
      base: price,
      rabat: null,
      rarity: null,
      owned: isOwned,
      selected: selectedOutfit === key,
      wearable: true,
      ready: true,
      locked: !isOwned && !price,
      level: 1,
      affordable: !isOwned && price > 0 && offer.feathers >= price,
      missing: isOwned ? 0 : Math.max(0, price - offer.feathers),
      icon: shopIcon(`outfit:${key}`),
    });
  }
  if (offer.goat.next) {
    const next = offer.goat.next;
    // Mnożnik po polsku: „×1,4”.
    const factor = (value) => `×${String(value).replace(".", ",")}`;
    tiles.push({
      ...next,
      section: "kozki",
      currency: "piorka",
      label: `Dłuższe kózki ${factor(GOAT_LEVELS[offer.goat.level].factor)}`,
      text: `W Sowiej Ucieczce, Sowich Torach i Sowie w Chmurach. Teraz: ${factor(offer.goat.factor)} (poziom ${offer.goat.level} z ${offer.goat.max}).`,
      base: next.price,
      rabat: null,
      rarity: null,
      wearable: false,
      ready: true,
      missing: Math.max(0, next.price - offer.feathers),
      icon: shopIcon("kozki"),
    });
  }

  for (const entry of CATALOG) {
    // Rzecz wielokrotna nigdy nie jest „posiadana” — ma zapas (liczbę sztuk) i zawsze da się ją kupić jeszcze raz.
    const repeatable = isRepeatable(entry);
    const isOwned = !repeatable && owned.has(entry.id);
    if (!isOwned && !isForSale(entry, games)) continue;
    // Półka rzeczy: `section` z katalogu (np. „kopalnia” — rzeczy kopalni Farmy), inaczej według rodzaju.
    const section =
      entry.section ||
      (entry.kind === "dziupla" ? (entry.slot === "polka" ? "polka" : "ozdoby") : SECTION_OF_KIND[entry.kind]);
    if (!section) continue;
    const price = priceFor(entry, { wallet, dayKey, nowMs, games });
    const decorSlot = entry.kind === "dziupla" && entry.slot !== "polka" ? entry.slot : null;
    tiles.push({
      id: entry.id,
      kind: entry.kind,
      slot: decorSlot,
      section,
      currency: "wypluffki",
      label: entry.label,
      text: entry.text,
      price: price.cena,
      base: price.bazowa,
      rabat: price.rabat,
      rarity: entry.rarity,
      owned: isOwned,
      selected: decorSlot ? placed[decorSlot] === entry.id : looks[entry.kind] === entry.id,
      wearable: entry.kind === "skorka" || Boolean(decorSlot),
      ready: isReady(entry),
      locked: false,
      level: 1,
      affordable: !isOwned && saldo >= price.cena,
      missing: isOwned ? 0 : Math.max(0, price.cena - saldo),
      colors: entry.kind === "skorka" ? skinColors(entry, dayKey) : null,
      pattern: entry.kind === "skorka" ? entry.pattern || null : null,
      icon: shopIcon(entry.id, entry.slot),
      repeatable,
      pack: repeatable ? packSize(entry) : 0,
      stockKey: repeatable ? stockKey(entry) : null,
      stock: repeatable ? stockOf(wallet, stockKey(entry)) : 0,
    });
  }
  return tiles;
}

// Ikonka waluty (rysowane piórko albo Wypluffka) i jej odmiana („piórek”, „Wypluffka”, „Wypluffków”).
const currencyIcon = (currency) => (currency === "piorka" ? uiIcon("piorko", { inline: true }) : WYPLUFFKA_SVG);
const currencyName = (currency, price) => {
  if (currency === "piorka") return "piórek";
  return price === 1 ? "Wypluffka" : "Wypluffków";
};

/** Obrazek kafelka: głowa sowy w kolorach (gatunek, skórka) albo ikonka. */
export function tileArt(tile) {
  // Skórka „Duszek” — Sówka w prześcieradle (nie samo przekolorowanie).
  if (tile.pattern === "duszek") return ghostSwatch("dz-tile-swatch");
  // Skórki z Sowich Eventów: „Sowa Noir” w kapeluszu i prochowcu, „Sowa Alchemik” w goglach i pelerynie, „Sowa
  // Czarodziej” w czapce, okularach i szaliku, „Sowa Cyberpunk” z irokezem i opaską, „Sowa Postapo” z plastrem i chustą.
  if (tile.pattern === "noir") return noirSwatch("dz-tile-swatch");
  if (tile.pattern === "alchemik") return alchemikSwatch("dz-tile-swatch");
  if (tile.pattern === "czarodziej") return czarodziejSwatch("dz-tile-swatch");
  if (tile.pattern === "cyberpunk") return cyberpunkSwatch("dz-tile-swatch");
  if (tile.pattern === "postapo") return postapoSwatch("dz-tile-swatch");
  if (tile.pattern === "sowiedzmin") return sowiedzminSwatch("dz-tile-swatch");
  if (tile.pattern === "duszkolap") return duszkolapSwatch("dz-tile-swatch");
  if (tile.pattern === "zombie") return zombieSwatch("dz-tile-swatch");
  if (tile.pattern === "mistrz") return mistrzSwatch("dz-tile-swatch");
  if (tile.colors) return owlSwatch(tile.colors, "dz-tile-swatch");
  return `<span class="dz-tile-icon" aria-hidden="true">${tile.icon || uiIcon("prezent")}</span>`;
}

/**
 * Przycisk kafelka według stanu: założone / „Załóż” / „Masz ✓” / „Wkrótce” / kłódka / cena („Kup”). `bankOnline` —
 * czy Sowi Bank działa (zakupy za Wypluffki wymagają internetu).
 */
export function tileButton(tile, { bankOnline = true } = {}) {
  const name = escapeHtml(tile.label);
  if (tile.owned && tile.wearable) {
    return tile.selected
      ? `<button type="button" class="dz-tile-button is-on" data-wear="${tile.id}" aria-pressed="true" aria-label="${name} — założone">Założone</button>`
      : `<button type="button" class="dz-tile-button" data-wear="${tile.id}" aria-pressed="false" aria-label="Załóż: ${name}">Załóż</button>`;
  }
  if (tile.owned) return `<span class="dz-tile-owned">Masz ✓</span>`;
  if (!tile.ready) return `<button type="button" class="dz-tile-button" disabled>Wkrótce</button>`;
  if (tile.locked) {
    const label = tile.price ? `Poziom ${tile.level}` : "Za misję";
    return `<button type="button" class="dz-tile-button" disabled>${uiIcon("klodka", { inline: true })} ${label}</button>`;
  }
  const offline = tile.currency === "wypluffki" && !bankOnline;
  const short = tile.currency === "piorka" && !tile.affordable;
  const price = `${currencyIcon(tile.currency)} ${formatNumber(tile.price)}`;
  return `<button type="button" class="dz-tile-button is-buy" data-buy="${tile.id}" aria-label="Kup: ${name} za ${formatNumber(tile.price)} ${currencyName(tile.currency, tile.price)}" ${offline || short ? "disabled" : ""}>${price}</button>${
    short ? `<small class="dz-tile-missing">Brakuje ${formatNumber(tile.missing)}</small>` : ""
  }`;
}

/** Kafelek HTML. */
export function tileHtml(tile, options = {}) {
  const rarity = tile.rarity ? RARITY[tile.rarity] : null;
  return `<article class="dz-tile${rarity ? ` is-${tile.rarity}` : " is-piorka"}${tile.owned ? " is-owned" : ""}${
    tile.ready ? "" : " is-soon"
  }" data-tile="${tile.id}" data-currency="${tile.currency}">
      ${tile.rabat ? `<span class="dz-tile-sale">−${tile.rabat.procent}%</span>` : ""}
      ${tile.ready ? "" : `<span class="dz-tile-soon">Wkrótce</span>`}
      <div class="dz-tile-art">${tileArt(tile)}</div>
      <strong class="dz-tile-name">${escapeHtml(tile.label)}</strong>
      ${rarity ? `<small class="dz-tile-rarity">${rarity.label}</small>` : ""}
      ${!tile.owned && tile.rabat ? `<span class="dz-tile-price">było <s>${formatNumber(tile.base)}</s></span>` : ""}
      ${tile.repeatable ? `<small class="dz-tile-stock" data-tile-stock>W zapasie: ${formatNumber(tile.stock)}</small>` : ""}
      ${tileButton(tile, options)}
    </article>`;
}

/**
 * Treść paragonu (rozdz. 5.2): numer, rzecz, cena (z rabatem), „VAT” 0, razem i saldo po zakupie; rzecz wielokrotna —
 * także stan zapasu po zakupie (`zapas`) i dopisek, że działa tylko tam, gdzie jej miejsce.
 */
export function receiptHtml({ numer, tile, saldo, zapas = null }) {
  const rabat = tile.rabat
    ? `<div><dt>${tile.rabat.zrodlo === "oferta" ? "Oferta dnia" : "Promocja Sowiego Banku"} −${tile.rabat.procent}%</dt><dd>było ${formatNumber(tile.base)}</dd></div>`
    : "";
  return `<div class="dz-receipt" data-receipt>
      <p class="dz-receipt-head">Sowi Bank — Paragon nr ${String(numer).padStart(4, "0")}</p>
      <dl>
        <div><dt>${escapeHtml(tile.label)} ×1</dt><dd>${formatNumber(tile.price)} ${WYPLUFFKA_SVG}</dd></div>
        ${rabat}
        <div><dt>VAT (Wypluffkowa Akcyza Tymczasowa)</dt><dd>0 ${WYPLUFFKA_SVG}</dd></div>
        <div class="is-total"><dt>Razem</dt><dd>${formatNumber(tile.price)} ${WYPLUFFKA_SVG}</dd></div>
        <div><dt>Saldo po zakupie</dt><dd data-receipt-saldo>${formatNumber(saldo)} ${WYPLUFFKA_SVG}</dd></div>
        ${
          tile.repeatable && zapas !== null
            ? `<div><dt>${escapeHtml(stockLabel(tile.stockKey))} — w zapasie</dt><dd data-receipt-stock>${formatNumber(zapas)}</dd></div>`
            : ""
        }
      </dl>
      <p class="dz-receipt-thanks">Dziękujemy! Hu-hu!</p>
      <p class="dz-proof-fine">${
        tile.repeatable ? escapeHtml(tile.text) : "To tylko wygląd — w grach nic nie zmienia."
      } *Wypluffki nie są prawdziwe.</p>
    </div>`;
}

// Pierwszy element z tekstu HTML (treść okna modalnego).
const node = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
};

/**
 * Wspólna logika sklepu dla Butiku i Szafy: createStore({ cloud, academy, platform, sound, topUp, now, games, onChange })
 * → { tiles(), tile(id), wallet(), bankOnline(), offerId(), purchase(id, trigger, { onDone }), wear(id), today(),
 *   message(tytuł, tekst, trigger), confirm({ title, text, trigger, confirmLabel, onConfirm }), onChange }.
 * `topUp(trigger)` otwiera „Doładuj Wypluffki”, `onChange()` — po zakupie i zmianie wyglądu (przerysowanie Dziupli).
 */
export function createStore({
  cloud,
  academy = () => globalThis.SowieAcademy,
  platform = globalThis.SowiePlatform,
  sound = () => {},
  topUp = () => {},
  now = () => Date.now(),
  games = [],
  onChange = () => {},
} = {}) {
  // Profil gracza ({} przed wczytaniem).
  const profile = () => cloud?.profile?.() || {};
  // Portfel Wypluffków (null, zanim bank go wczyta).
  const wallet = () => (cloud?.bank?.known?.() ? cloud.bank.wallet() : null);
  // Dzień UTC (oferta dnia zmienia się o północy UTC, jak zadania dnia).
  const today = () => utcDayKey(now());
  // Kafelki sklepu w bieżącym stanie (profil, Akademia, portfel, oferta dnia).
  const tiles = () =>
    shopTiles({
      profile: profile(),
      academy: academy()?.snapshot?.() || {},
      wallet: wallet(),
      cosmetics: platform?.COSMETICS || {},
      dayKey: today(),
      nowMs: now(),
      games,
    });
  // Kafelek po identyfikatorze, stan banku i identyfikator oferty dnia.
  const tile = (id) => tiles().find((entry) => entry.id === id) || null;
  const bankOnline = () => cloud?.bank?.available?.() === "online";
  const offerId = () => (wallet() ? dailyOfferId(today(), ownedIds(wallet()), games) : null);

  // Okno z informacją i „Rozumiem”; fokus wraca na przycisk.
  function message(title, text, trigger) {
    openModal({
      title,
      content: text,
      actions: [{ label: "Rozumiem", primary: true, onClick: (close) => close() }],
      onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
    });
  }

  /** Okno potwierdzenia (Anuluj / Kup) — np. zakup ozdoby za piórka w Dekoratorze. */
  function confirm({ title, text, trigger, confirmLabel = "Kup", onConfirm }) {
    openModal({
      title,
      content: text,
      actions: [
        { label: "Anuluj", onClick: (close) => close() },
        {
          label: confirmLabel,
          primary: true,
          onClick: (close) => {
            close();
            onConfirm?.();
          },
        },
      ],
      onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
    });
  }

  /** Załóż / postaw posiadaną rzecz. → true, gdy zmieniono. */
  function wear(id) {
    const entry = tile(id);
    if (!entry?.owned || !entry.wearable) return false;
    let changed = false;
    if (id.startsWith("species:")) changed = selectSpecies(entry.key, { cloud });
    else if (id.startsWith("outfit:")) {
      if (profile().cosmetics?.selected !== entry.key) {
        cloud?.updateProfile?.((current) => ((current.cosmetics ||= { unlocked: ["none"] }).selected = entry.key), {
          delayMs: 300,
        });
        changed = true;
      }
    } else if (entry.kind === "skorka") changed = selectLook("skorka", entry.selected ? null : id, { cloud });
    else if (entry.slot && normalizeDziupla(profile().dziupla).placed[entry.slot] !== id) {
      // Ozdoba na swoje miejsce w pokoju (zapis klucz po kluczu — `placeDecor`).
      cloud?.updateProfile?.((current) => placeDecor(current, entry.slot, id), { delayMs: 300 });
      changed = true;
    }
    if (changed) onChange(id);
    return changed;
  }

  // Okno po zakupie (za Wypluffki — paragon); rzecz do założenia albo postawienia ma „Załóż teraz” / „Postaw teraz”.
  function done(id, { trigger, onDone, receipt = "" }) {
    const entry = tile(id) || { label: itemById(id)?.label || id };
    const content = receipt ? node(receipt) : `${entry.label} — kupione!`;
    const canWear = entry.wearable && entry.owned && !entry.selected;
    openModal({
      title: receipt ? "Kupione!" : "Kupione w Sowim Butiku!",
      content,
      className: receipt ? "is-receipt" : "",
      actions: canWear
        ? [
            { label: "Później", onClick: (close) => close() },
            {
              label: entry.slot ? "Postaw teraz" : "Załóż teraz",
              primary: true,
              onClick: (close) => {
                close();
                wear(id);
                onDone?.(id);
              },
            },
          ]
        : [{ label: "Hu-hu!", primary: true, onClick: (close) => close() }],
      onClose: () => {
        onDone?.(id);
        if (trigger?.isConnected) trigger.focus?.({ preventScroll: true });
      },
    });
  }

  // Zakup za piórka z potwierdzeniem (shared/meta/shop.js → buy).
  function buyWithFeathers(entry, trigger, onDone) {
    const feathers = academy()?.snapshot?.()?.feathers || 0;
    openModal({
      title: "Kupić w Sowim Butiku?",
      content: `${entry.label} za ${formatNumber(entry.price)} piórek (masz ${formatNumber(feathers)}).`,
      actions: [
        { label: "Anuluj", onClick: (close) => close() },
        {
          label: "Kup",
          primary: true,
          onClick: (close) => {
            close();
            const result = buy(entry.id, { cloud, academy: academy(), cosmetics: platform?.COSMETICS || {} });
            if (!result.ok) {
              message("Sowi Butik", BUY_REASONS[result.reason] || BUY_REASONS.blad, trigger);
              return;
            }
            sound("zakup");
            onChange(entry.id);
            done(entry.id, { trigger, onDone });
          },
        },
      ],
      onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
    });
  }

  // Nakładka „Przetwarzanie… hu-hu” na czas zakupu; zwraca funkcję, która ją zdejmuje.
  function processing() {
    const overlay = node(`<div class="dz-buying" role="status" aria-live="polite">
        <span class="dz-topup-spinner" aria-hidden="true">${uiIcon("sowa")}</span><p>Przetwarzanie… hu-hu</p></div>`);
    document.body.appendChild(overlay);
    return () => overlay.remove();
  }

  // Zakup za Wypluffki: bez sieci albo portfela — komunikat, za mało — propozycja doładowania, inaczej potwierdzenie,
  // zakup w banku (co najmniej 0,5 s „przetwarzania”) i paragon.
  async function buyWithWypluffki(entry, trigger, onDone) {
    if (!bankOnline()) return message("Sowi Bank", BUY_REASONS.offline, trigger);
    const current = wallet();
    if (!current) return message("Sowi Bank", BUY_REASONS["brak-portfela"], trigger);
    if (current.saldo < entry.price) {
      const missing = entry.price - current.saldo;
      openModal({
        title: "Za mało Wypluffków",
        content: `Brakuje Ci ${formatNumber(missing)} ${currencyName("wypluffki", missing)}. Może hu-hu na kozę?`,
        actions: [
          { label: "Nie teraz", onClick: (close) => close() },
          {
            label: "Doładuj",
            primary: true,
            onClick: (close) => {
              close();
              topUp(trigger);
            },
          },
        ],
        onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
      });
      return;
    }
    openModal({
      title: "Kupić za Wypluffki?",
      content: entry.repeatable
        ? `Kupić ${entry.label} za ${formatNumber(entry.price)} ${currencyName("wypluffki", entry.price)}? ${entry.text} W zapasie masz: ${formatNumber(entry.stock)}.`
        : `Kupić ${entry.label} za ${formatNumber(entry.price)} ${currencyName("wypluffki", entry.price)}? To tylko wygląd — w grach nic nie zmienia.`,
      actions: [
        { label: "Anuluj", onClick: (close) => close() },
        {
          label: "Kup",
          primary: true,
          onClick: async (close) => {
            close();
            const numer = Object.keys(current.kupione || {}).length + 1;
            const stop = processing();
            const [result] = await Promise.all([
              buyItem(entry.id, { cloud, dayKey: today(), nowMs: now(), games }),
              new Promise((resolve) => setTimeout(resolve, 500)),
            ]);
            stop();
            if (!result.ok) {
              message("Sowi Bank", BUY_REASONS[result.reason] || BUY_REASONS.blad, trigger);
              return;
            }
            sound("zakup");
            await cloud.bank.load?.();
            onChange(entry.id);
            done(entry.id, {
              trigger,
              onDone,
              receipt: receiptHtml({
                numer,
                tile: { ...entry, price: result.cena ?? entry.price },
                saldo: result.saldo,
                zapas: entry.repeatable ? result.zapas : null,
              }),
            });
          },
        },
      ],
      onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
    });
  }

  /** Zakup kafelka (piórka albo Wypluffki) z potwierdzeniem; `onDone(id)` po zamknięciu podsumowania. */
  function purchase(id, trigger, { onDone } = {}) {
    const entry = tile(id);
    if (!entry) return;
    if (entry.owned) return message("Sowi Butik", BUY_REASONS.owned, trigger);
    if (!entry.ready) return message("Sowi Butik", BUY_REASONS.wkrotce, trigger);
    if (entry.currency === "piorka") buyWithFeathers(entry, trigger, onDone);
    else buyWithWypluffki(entry, trigger, onDone);
  }

  return { tiles, tile, wallet, bankOnline, offerId, purchase, wear, today, message, confirm, onChange };
}

// --- ekran Butiku --------------------------------------------------------------------------------------------------

/** Wyciąg z konta: wpisy historii portfela (doładowania z notkami Koziego Admina, zakupy, korekty, zwroty). */
export function historyHtml(rows = []) {
  if (!rows.length) return `<p class="dz-shop-empty">Na koncie jeszcze nic się nie działo. Hu-hu!</p>`;
  return `<ol class="dz-history">${rows
    .map((row) => {
      const change = Math.floor(Number(row.zmiana) || 0);
      const count = Math.floor(Number(row.ilosc) || 0);
      const what =
        row.rodzaj === "zakup"
          ? `${itemById(row.kod)?.label || row.kod}${count > 0 ? ` (+${formatNumber(count)})` : ""}`
          : row.notka || row.kod || "";
      return `<li data-history="${escapeHtml(row.rodzaj)}">
          <span class="dz-history-when">${escapeHtml(formatDate(row.at))}</span>
          <span class="dz-history-what"><strong>${escapeHtml(HISTORY_KINDS[row.rodzaj] || row.rodzaj)}</strong>${what ? ` · ${escapeHtml(what)}` : ""}</span>
          <span class="dz-history-change${change < 0 ? " is-minus" : ""}">${change < 0 ? "−" : "+"}${formatNumber(Math.abs(change))}</span>
        </li>`;
    })
    .join("")}</ol>`;
}

/** Program VIP „Sowi Klub”: poziom, postęp do następnego i lista poziomów. */
export function vipHtml(wallet) {
  const level = vipLevel(wallet?.wydano || 0);
  const share = level.next ? Math.min(1, (wallet?.wydano || 0) / level.next.min) : 1;
  return `<section class="dz-vip" data-vip-card>
      <p class="dz-vip-level">${vipIcon(level.id)} <strong>${level.label}</strong>${level.id === "humbak" ? " — Sowi Wieloryb" : ""}</p>
      <p>Wydano: ${WYPLUFFKA_SVG} ${formatNumber(wallet?.wydano || 0)}${
        level.next ? ` · do poziomu ${level.next.label} brakuje ${formatNumber(level.brakuje)}` : ""
      }</p>
      <span class="dz-vip-bar" aria-hidden="true"><span style="transform:scaleX(${share})"></span></span>
      <ul class="dz-vip-levels">${VIP_LEVELS.map(
        (entry) =>
          `<li${entry.id === level.id ? ' aria-current="true"' : ""}>${vipIcon(entry.id)} ${entry.label} <small>od ${formatNumber(entry.min)}</small></li>`,
      ).join("")}</ul>
      <p class="dz-proof-fine">Poziomy dają tylko wygląd: ramkę licznika, a Humbak — Pluszowego Humbaka VIP do Dziupli.</p>
    </section>`;
}

/**
 * Otwiera Sowi Butik (pełny ekran nad Dziuplą). `store` — createStore, `tab` — zakładka na start, `offer` — przewiń
 * do oferty dnia, `trigger` — element, na który wraca fokus. → { root, close(), render() }.
 */
export function openShop({ store, cloud, topUp = () => {}, tab = "sowka", offer = false, trigger = null, now } = {}) {
  const clock = now || (() => Date.now());
  const state = { tab: SHOP_TABS.some((entry) => entry.id === tab) ? tab : "sowka", filter: "wszystko" };
  let offerDay = store.today();
  let extended = false;
  const sheet = openSheet({
    title: "Sowi Butik",
    name: "butik",
    className: "dz-shop",
    trigger,
    onClose: () => {
      clearInterval(timer);
      unsubscribe?.();
      window.removeEventListener("sowie:academy-changed", render);
    },
  });

  // Górny pasek Butiku: piórka, Wypluffki z „+”, poziom VIP, ogłoszenie admina, promocja i stan banku.
  function bar() {
    const wallet = store.wallet();
    const feathers = globalThis.SowieAcademy?.snapshot?.()?.feathers || 0;
    const vip = vipLevel(wallet?.wydano || 0);
    const promo = activePromo(wallet, clock());
    return `<div class="dz-shop-bar">
        <span class="dz-pill" data-shop-feathers aria-label="Piórka">${uiIcon("piorko", { inline: true })} <strong>${formatNumber(feathers)}</strong></span>
        <span class="dz-pill dz-pill-wypluffki" data-vip="${vip.id}"><span aria-label="Wypluffki">${WYPLUFFKA_SVG} <strong data-shop-saldo>${wallet ? formatNumber(wallet.saldo) : "–"}</strong></span>
          <button type="button" class="dz-plus" data-shop-topup aria-label="Doładuj Wypluffki">+</button></span>
        <span class="dz-vip-badge" title="Sowi Klub">${vipIcon(vip.id)} ${vip.label}</span>
      </div>
      ${wallet?.ogloszenie ? `<p class="dz-shop-announce" data-shop-announce>${uiIcon("ogloszenie", { inline: true })} ${escapeHtml(wallet.ogloszenie)}</p>` : ""}
      ${
        promo
          ? `<p class="dz-shop-announce" data-shop-promo>Promocja Sowiego Banku: −${promo.procent}% na rzeczy premium do ${escapeHtml(
              new Date(promo.do).toLocaleDateString("pl-PL", { day: "numeric", month: "long" }),
            )}</p>`
          : ""
      }
      ${store.bankOnline() ? "" : `<p class="dz-shop-offline" role="status">${BUY_REASONS.offline}</p>`}`;
  }

  // Oferta dnia z rabatem i odliczaniem do północy UTC.
  function offerHtml() {
    const id = store.offerId();
    const entry = id ? store.tile(id) : null;
    if (!entry) return "";
    return `<section class="dz-offer" data-shop-offer aria-label="Oferta dnia">
        <p class="dz-offer-head"><strong>OFERTA DNIA −${entry.rabat?.procent || DAILY_DISCOUNT}%</strong> <span>kończy się za <span data-offer-timer>${offerCountdown(clock())}</span></span></p>
        ${extended ? `<p class="dz-offer-extended">Oferta przedłużona! (jak zawsze)</p>` : ""}
        <div class="dz-tiles is-one">${tileHtml(entry, { bankOnline: store.bankOnline() })}</div>
      </section>`;
  }

  // Zakładki działów Butiku.
  function tabsHtml() {
    return `<div class="dz-shop-tabs" role="tablist" aria-label="Działy Butiku">${SHOP_TABS.map(
      (entry) =>
        `<button type="button" role="tab" data-shop-tab="${entry.id}" aria-selected="${entry.id === state.tab}">${entry.label}</button>`,
    ).join("")}</div>`;
  }

  // Działy bieżącej zakładki z kafelkami (filtr waluty).
  function sectionsHtml() {
    const tiles = store.tiles().filter((entry) => state.filter === "wszystko" || entry.currency === state.filter);
    const html = SECTIONS.filter((section) => section.tab === state.tab)
      .map((section) => {
        const list = tiles.filter((entry) => entry.section === section.id && entry.id !== "outfit:none");
        if (!list.length) return "";
        return `<section class="dz-shop-section" data-shop-section="${section.id}">
            <h3>${section.label}</h3>
            <div class="dz-tiles">${list.map((entry) => tileHtml(entry, { bankOnline: store.bankOnline() })).join("")}</div>
          </section>`;
      })
      .join("");
    const note = state.tab === "dziupla" ? `<p class="dz-shop-note">${DZIUPLA_TAB_NOTE}</p>` : "";
    return html + note || `<p class="dz-shop-empty">Tu nic nie ma w tej walucie.</p>`;
  }

  // Zakładka Wypluffki: karta VIP, doładowanie, wyciąg z konta, kolejka próśb i „Na deser” (Wkrótce).
  function wypluffkiHtml() {
    const wallet = store.wallet();
    return `${vipHtml(wallet)}
      <div class="dz-shop-actions">
        <button type="button" class="dz-topup-pay" data-shop-topup>Doładuj Wypluffki</button>
        <button type="button" class="dz-topup-secondary" data-shop-history>Wyciąg z konta</button>
      </div>
      <p class="dz-topup-queue" data-shop-queue hidden></p>
      <section class="dz-shop-section">
        <h3>Na deser</h3>
        <div class="dz-tiles">
          <article class="dz-tile is-epicki is-soon"><span class="dz-tile-soon">Wkrótce</span>
            <div class="dz-tile-art"><span class="dz-tile-icon" aria-hidden="true">${uiIcon("jajko")}</span></div>
            <strong class="dz-tile-name">${EGG.label}</strong>
            <small class="dz-tile-rarity">Rzadki 60% · Epicki 35% · Legendarny 5%</small>
            <span class="dz-tile-price">${WYPLUFFKA_SVG} ${formatNumber(EGG.cena)}</span>
            <button type="button" class="dz-tile-button" disabled>Wkrótce</button></article>
          <article class="dz-tile is-rzadki is-soon"><span class="dz-tile-soon">Wkrótce</span>
            <div class="dz-tile-art"><span class="dz-tile-icon" aria-hidden="true">${uiIcon("reklama")}</span></div>
            <strong class="dz-tile-name">Obejrzyj reklamę</strong>
            <small class="dz-tile-rarity">za 0 Wypluffków</small>
            <button type="button" class="dz-tile-button" disabled>Wkrótce</button></article>
        </div>
      </section>`;
  }

  // Rysuje cały Butik od nowa, zachowując przewinięcie i fokus na kafelku.
  function render() {
    if (sheet.closed()) return;
    const scroll = sheet.root.scrollTop;
    const focusKey = document.activeElement?.closest?.("[data-tile]")?.dataset.tile;
    sheet.body.innerHTML = `${bar()}${offerHtml()}${tabsHtml()}
      ${
        state.tab === "wypluffki"
          ? wypluffkiHtml()
          : `<div class="dz-shop-filter" role="group" aria-label="Waluta">${SHOP_FILTERS.map(
              (entry) =>
                `<button type="button" class="dz-chip" data-shop-filter="${entry.id}" aria-pressed="${entry.id === state.filter}">${entry.icon ? `${uiIcon(entry.icon, { inline: true })} ` : ""}${entry.label}</button>`,
            ).join("")}</div><div data-shop-panel>${sectionsHtml()}</div>`
      }
      <footer class="dz-shop-foot">
        <p><button type="button" class="dz-link" data-shop-rules>Regulamin</button> ·
          <button type="button" class="dz-link" data-shop-kantor>Kantor</button> ·
          <button type="button" class="dz-link" data-shop-vip>Program VIP</button></p>
        <p class="dz-proof-fine">*Wypluffki nie są prawdziwe i nic nie kosztują. Wszystko w Butiku to tylko wygląd — poza ruchami do trybu bez końca w Sowich Trójkach (poziomy z gwiazdkami bez zmian).</p>
      </footer>`;
    sheet.root.scrollTop = scroll;
    if (focusKey)
      sheet.body.querySelector(`[data-tile="${focusKey}"] button:not([disabled])`)?.focus({ preventScroll: true });
    if (state.tab === "wypluffki") renderQueue();
  }

  // Prośby o doładowanie czekające na Koziego Admina (z banku).
  async function renderQueue() {
    const rows = (await cloud?.bank?.requests?.(20)) || [];
    const target = sheet.body.querySelector("[data-shop-queue]");
    const pending = rows.filter((row) => row.status === "czeka");
    if (!target || !pending.length) return;
    target.hidden = false;
    target.innerHTML = `Twoje hu-hu w kolejce (${pending.length}/${MAX_PENDING}): ${pending
      .map((row) => `<span>${escapeHtml(row.id || row.kod)} ${uiIcon("klepsydra", { inline: true })}</span>`)
      .join(" ")} — czeka na ${KOZI_ADMIN.kogo}`;
  }

  // Okno „Wyciąg z konta” (30 ostatnich operacji z banku).
  async function showHistory(trigger) {
    const rows = (await cloud?.bank?.history?.(30)) || [];
    const content = node(`<div class="dz-history-wrap">${historyHtml(rows)}</div>`);
    openModal({
      title: "Wyciąg z konta",
      content,
      className: "is-history",
      actions: [{ label: "Zamknij", primary: true, onClick: (close) => close() }],
      onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
    });
  }

  sheet.root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.shopTab) {
      state.tab = target.dataset.shopTab;
      render();
      sheet.body.querySelector(`[data-shop-tab="${state.tab}"]`)?.focus({ preventScroll: true });
    } else if (target.dataset.shopFilter) {
      state.filter = target.dataset.shopFilter;
      render();
      sheet.body.querySelector(`[data-shop-filter="${state.filter}"]`)?.focus({ preventScroll: true });
    } else if (target.dataset.buy) store.purchase(target.dataset.buy, target, { onDone: render });
    else if (target.dataset.wear) {
      store.wear(target.dataset.wear);
      render();
    } else if (target.hasAttribute("data-shop-topup")) topUp(target, render);
    else if (target.hasAttribute("data-shop-history")) showHistory(target);
    else if (target.hasAttribute("data-shop-rules"))
      store.message("Regulamin Sowiego Banku", REGULAMIN.join(" "), target);
    else if (target.hasAttribute("data-shop-kantor")) store.message("Kantor Sowiego Banku", KANTOR, target);
    else if (target.hasAttribute("data-shop-vip")) {
      openModal({
        title: "Program VIP „Sowi Klub”",
        content: node(vipHtml(store.wallet())),
        actions: [{ label: "Hu-hu!", primary: true, onClick: (close) => close() }],
        onClose: () => target.isConnected && target.focus({ preventScroll: true }),
      });
    }
  });

  // Odliczanie oferty dnia; po północy (UTC) — nowa oferta i „Oferta przedłużona! (jak zawsze)”.
  const timer = setInterval(() => {
    const day = store.today();
    if (day !== offerDay) {
      offerDay = day;
      extended = true;
      render();
      return;
    }
    const node = sheet.body.querySelector("[data-offer-timer]");
    if (node) node.textContent = offerCountdown(clock());
  }, 1000);
  const unsubscribe = cloud?.bank?.onWallet?.(() => render());
  window.addEventListener("sowie:academy-changed", render);

  render();
  if (offer) sheet.body.querySelector("[data-shop-offer]")?.scrollIntoView({ block: "start" });
  sheet.body.querySelector(`[data-shop-tab="${state.tab}"]`)?.focus({ preventScroll: true });
  return { root: sheet.root, close: sheet.close, render };
}
