// Sowia Farma — arkusze od dołu ekranu (Analiza 8, rozdz. 5.2, 6, 9.2, 11.3, 12): „Poranek”, „Kończysz dzień?”,
// plecak, prognoza, mapa (szybka podróż i ustawienia Farmy), dom i szklarnia (w etapie F2 jako arkusze z miejscami na
// rośliny — wnętrza na płótnie w F4), miasteczko Sowiogród ze sklepami (ulica z mieszkańcami — F5) i opis kafelka po
// przytrzymaniu. Arkusze to wspólne okna `openModal` (shared/ui/modal.js): duże wiersze, cena w Dziupakach, „Kup” /
// „Kup ×5”. Wszystkie czynności idą przez czyste funkcje z sim/ — arkusz tylko je wywołuje i odświeża się.
import { openModal } from "../../shared/ui/index.js";
import {
  AREAS,
  BAG_WARN_FREE,
  FESTIVALS,
  FESTIVAL_DAY,
  SEASONS,
  SEASON_DAYS,
  SEASON_NAMES,
  calendarOf,
  dziupaki,
  plural,
  reasonText,
} from "../config.js";
import { FRIENDS, FRIEND_GENITIVE } from "../data/friends.js";
import {
  DECOR,
  DECOR_PLACES,
  DECOR_SOURCES,
  PREMIUM_TOOLS,
  REWARD_LETTERS,
  isAnimalGoods,
  isDish,
  isKeepsake,
  itemInfo,
  rewardHint,
} from "../data/items.js";
import { START_RECIPES, recipeById } from "../data/recipes.js";
import { SHOPS, TOWN_NAME, weatherQuip } from "../data/npcs.js";
import { plantById } from "../data/plants.js";
import { autoAct, discardFromChest, moveChest, pickUp, setPremium, storeAllCrops, uproot } from "../sim/actions.js";
import { tilesOf } from "../sim/areas.js";
import { bagCapacity, bagStatus, canAdd, chestCapacity, chestFree, groupItems, slotsUsed } from "../sim/bag.js";
import { UPGRADES } from "../data/upgrades.js";
import {
  boxCrops,
  boxValue,
  buy,
  clearDecor,
  cozyProgress,
  deliverOrder,
  festivalToday,
  joinFestival,
  heartsToNext,
  nextUpgrade,
  pendingLevel,
  rank,
  SEED_GROUPS,
  sell,
  sellAll,
  sellPrice,
  setDecor,
  shipAllToBox,
  shipToBox,
  shopOffers,
  takeFromBox,
  upgradeAvailable,
  upgradeName,
} from "../sim/economy.js";
import { clinicOpen } from "../sim/clinic.js";
import { laundryOpen } from "../sim/laundry.js";
import { MOTH_IDS } from "../data/forest.js";
import { albumCount, forestOpen } from "../sim/forest.js";
import { GOALS, currentGoal } from "../sim/tutorial.js";
import { WEATHERS } from "../sim/weather.js";
import { birthdayFriends, deliverRequest, perkWaiting, sellBonus, shopDiscount } from "../sim/friends.js";
import { balloonIcon, checkIcon, flowerIcon, giftIcon, heartIcon, letterIcon, wagonIcon } from "./friend-icons.js";
import { visitsFor } from "../sim/visitors.js";
import { leafIcon } from "./tree-icons.js";
import { MAP_ICONS, doneIcon, heartsRow, morningIcon, seasonIcon, targetIcon, tentIcon } from "./svg-icons.js";
import { iconElement, iconRatio } from "./icons.js";
import {
  birthdayLines,
  cozyLine,
  dayLabel,
  decayMorningText,
  deviceText,
  visitMorningText,
  forecastDays,
  frostForecast,
  friendLetterCards,
  helperGoatMorningText,
  lodgerMorningText,
  morningLines,
  nextBirthdaysText,
  nextVisitorsText,
  requestMorningText,
  requestText,
  sleepSummary,
  tileInfo,
  wandererLines,
} from "./texts.js";

// Nowy element z klasą i tekstem.
export function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** Ikonka SVG (tekst SVG z ui/friend-icons.js) w znaczniku `span` z klasą `className`. */
export function svgSpan(svg, className = "farma-svg") {
  const node = el("span", className);
  node.innerHTML = svg;
  return node;
}

/**
 * Mrozy (Analiza 14, M1): śnieżynka przy nazwie rośliny, która przetrwa zimę na polu albo w ogrodzie (`zimuje`; nasiona
 * w sklepie i w plecaku). → węzeł albo null.
 */
export function winterMark(plantId) {
  const entry = plantById(plantId);
  if (!entry?.zimuje) return null;
  const mark = svgSpan(seasonIcon("zima"), "farma-svg farma-winter-mark");
  mark.dataset.winter = "1";
  mark.setAttribute("role", "img");
  mark.setAttribute("aria-label", "przetrwa zimę");
  mark.title = "Przetrwa zimę na polu i w ogrodzie";
  return mark;
}

/**
 * Cena ze zniżką przyjaciela (etap 3, P4a): przed tekstem ceny — przekreślona pełna cena (`s.farma-price-full`),
 * „50 45 Dziupaków”. Bez `full` — bez zmian. → ten sam węzeł.
 */
export function strikeFull(node, full) {
  if (!(full > 0)) return node;
  const old = el("s", "farma-price-full", String(full));
  old.setAttribute("aria-label", `bez zniżki ${full}`);
  node.prepend(old, " ");
  return node;
}

/**
 * Notka nad listą sklepu: zniżka albo lepsza cena od przyjaciela (serduszko SVG). Po spadku przyjaźni (P4c) — że
 * nagroda wróci przy 4 kwiatkach (paczuszka SVG, `data-waiting`). → węzeł albo null.
 */
export function perkNote(state, shopId, { sells = false } = {}) {
  const perk = sells ? sellBonus(state, shopId) : shopDiscount(state, shopId);
  if (!perk) {
    const waiting = perkWaiting(state, shopId, { sells });
    if (!waiting) return null;
    const note = el("p", "farma-note farma-perk is-waiting");
    note.dataset.waiting = waiting.who;
    const text = sells
      ? `${FRIENDS[waiting.who].short} znów zapłaci ${waiting.percent}% więcej za plony, gdy przyjaźń wróci do ${waiting.need} kwiatków.`
      : `Zniżka od ${FRIEND_GENITIVE[waiting.who]} (${waiting.percent}%) wróci przy ${waiting.need} kwiatkach przyjaźni.`;
    note.append(svgSpan(giftIcon()), el("span", "", text));
    return note;
  }
  const note = el("p", "farma-note farma-perk");
  note.dataset[sells ? "bonus" : "discount"] = perk.who;
  // Dzień mewy od Henia (odwiedziny za 8 kwiatków, P4b): wyższa premia tylko dziś.
  if (perk.gull) note.dataset.gull = "";
  const text = perk.gull
    ? `Mewa od Henia: dziś płaci Ci ${perk.percent}% więcej za plony — odwiedziny przyjaciela.`
    : sells
      ? `${FRIENDS[perk.who].short} płaci Ci ${perk.percent}% więcej za plony — nagroda za przyjaźń.`
      : `Zniżka od ${FRIEND_GENITIVE[perk.who]}: ${perk.percent}% mniej Dziupaków — nagroda za przyjaźń.`;
  note.append(svgSpan(heartIcon()), el("span", "", text));
  return note;
}

// Przycisk w stylu Sowiego Świata (`primary` — główny, `data` — atrybuty `data-*` dla testów).
export function button(label, onClick, { primary = false, disabled = false, data = null } = {}) {
  const node = el("button", primary ? "sowie-ui-button is-primary" : "sowie-ui-button", label);
  node.type = "button";
  node.disabled = disabled;
  if (data) Object.assign(node.dataset, data);
  node.addEventListener("click", onClick);
  return node;
}

/** Wiersz listy: [obrazek] [nazwa i cena jedna pod drugą] [przyciski obok siebie] — mieści się od 320 px. */
export function finishRow(item) {
  const text = el("div", "farma-item-text");
  const actions = el("div", "farma-item-actions");
  for (const child of [...item.children]) {
    if (child.classList.contains("farma-pic")) continue;
    if (child.tagName === "BUTTON") actions.append(child);
    else text.append(child);
  }
  item.append(text);
  if (actions.children.length) item.append(actions);
  return item;
}

// Ikony w listach arkuszy (etap F6): 40 px CSS, z pamięci render/items.js (ctx.items).
const PIC_PX = 40;

// Nagłówki grup w Kozim Sklepiku poza grupami nasion (SEED_GROUPS).
const SHOP_GROUP_NAMES = Object.freeze({
  nawozy: "Nawozy",
  // Mrozy (Analiza 14, M1): Słomiane kapturki.
  okrycia: "Na mróz",
  kuchnia: "Do kuchni",
  pralnia: "Do pralni",
});
// Etap 4 (PR5): ikony ulepszeń pralni w Warsztacie i Stolarni — klucz `sprzet:<id>` według poziomu.
const LAUNDRY_GEAR_PICS = Object.freeze({
  pralka: (level) => `pralka-${level}`,
  pralki: () => "pralki",
  suszarka: (level) => `suszarka-${level}`,
  maszyna: () => "maszyna",
  lada: (level) => `lada-${level}`,
  szyld: () => "szyld",
  // Dłuższy sznurek (2026-12-15): 4 albo 5 rzeczy na sznurku.
  sznurek: (level) => `sznurek-${level}`,
  // Sowy-roboty (PR6) — robot przy pracy.
  trybik: () => "trybik",
  zebatka: () => "zebatka",
  srubka: () => "srubka",
});

/** Pole z ikoną (płótno z pamięci) albo puste pole tej samej wielkości — wiersze list mają równe wcięcia. */
export function picture(source) {
  const holder = el("span", "farma-pic");
  if (source) holder.append(iconElement(source, PIC_PX));
  return holder;
}

/**
 * Wspólny kontekst arkuszy: { state(), crops, items (ikony ekwipunku — render/items.js), refresh(), toast(text),
 * play(name), onSleep(), go(place), friends() — księga „Przyjaciele” (etap 3, P2) }.
 */
export function createSheets(ctx) {
  let open = null;
  const close = () => open?.close();
  const show = (options) => {
    close();
    const modal = openModal({
      ...options,
      root: ctx.root,
      className: `farma-sheet ${options.className || ""}`.trim(),
      onClose: () => {
        if (open === modal) open = null;
        options.onClose?.();
        ctx.refresh();
      },
    });
    open = modal;
    return modal;
  };
  const px = () => PIC_PX * iconRatio();
  /** Ikona przedmiotu z plecaka (klucz `nasiona:…`, `plon:…`, `nawoz:…`…). */
  const itemPic = (key) => picture(key ? ctx.items.canvasFor(key, px()) : null);
  /** Rysunek pogody `id` (płótno z pamięci, jak w nagłówku) jako obrazek `cssPx` px — etap P9 zamiast emoji pogody. */
  const weatherPic = (id, cssPx) =>
    iconElement(ctx.items.weatherCanvas(id, cssPx * iconRatio()), cssPx, "farma-icon farma-weather-pic");
  /** Serduszka Rangi (`count` całych) — rysowane SVG w znaczniku `span.farma-svg`. */
  const heartsNode = (count) => svgSpan(heartsRow(count * 2));
  /** Cena „N Dziupaków + serduszka” z rysowanymi serduszkami Rangi: `span.farma-price`. */
  const priceWithHearts = (text, hearts) => {
    const node = el("span", "farma-price", `${text} + `);
    node.append(heartsNode(hearts));
    return node;
  };
  /** Ikona oferty sklepu: przedmiot — jego ikona; ulepszenie narzędzia — narzędzie na nowym poziomie; plecak — plecak. */
  function offerPic(offer) {
    if (offer.kind === "item") return itemPic(offer.key);
    if (offer.kind === "upgrade") {
      const upgrade = UPGRADES[offer.id];
      if (upgrade?.kind === "tool" && ["konewka", "motyka", "sierp"].includes(offer.id))
        return picture(ctx.items.toolCanvas(offer.id, offer.level, null, px()));
      if (offer.id === "plecak") return picture(ctx.items.bagCanvas("ok", px()));
      // Etap 4 (KU3): piekarnik do Kuchni w Warsztacie Pójdźki.
      if (offer.id === "piekarnik") return itemPic("sprzet:piekarnik");
      // Etap 4 (PR5): urządzenia Pralni pod Bąbelkiem — rysunek na zamawianym poziomie (render/art/laundry.js).
      const gear = LAUNDRY_GEAR_PICS[offer.id];
      if (gear) return itemPic(`sprzet:${gear(Math.max(1, offer.level || 1))}`);
    }
    return picture(null);
  }
  /** Pasek zapełnienia (plecak, skrzynia): „Plecak: 7 / 12 miejsc” i kreska; `status` — "ok" / "prawie" / "pelny". */
  function capacity(label, used, total, status = "ok") {
    const box = el("div", "farma-capacity");
    box.dataset.status = status;
    const words = { ok: "", prawie: " · prawie pełny", pelny: " · pełny!" };
    box.append(el("span", "", `${label}: ${used} / ${total} miejsc${words[status] || ""}`));
    const bar = el("i", "farma-capacity-bar");
    const fill = el("b");
    fill.style.width = `${Math.min(100, Math.round((used / Math.max(1, total)) * 100))}%`;
    bar.append(fill);
    box.append(bar);
    return box;
  }

  /**
   * Podpowiedź pod paskiem zapełnienia, gdy brakuje miejsca (prośba gracza K35 z 2026-12-30): gdzie kupić następny
   * rozmiar („plecak” albo „skrzynia”) albo że zamówiony będzie rano. Największy rozmiar albo Gniazdko jeszcze
   * zamknięte — null.
   */
  function biggerNote(id) {
    const state = ctx.state();
    const waiting = pendingLevel(state, id);
    const next = nextUpgrade(state, id);
    if (waiting === null && !(next && upgradeAvailable(state, id))) return null;
    const note = el(
      "p",
      "farma-note",
      waiting === null
        ? `Brakuje miejsca? „${upgradeName(id, next.level)}” zamówisz w Przytulnym Gniazdku w Sowiogrodzie.`
        : `„${upgradeName(id, waiting)}” będzie jutro rano.`,
    );
    note.dataset.bigger = id;
    return note;
  }

  /** Licznik Przytulności w Gniazdku: napis (`cozyLine`), kreska od progu obecnego poziomu do następnego, podpowiedź. */
  function cozyMeter(state) {
    const cozy = cozyProgress(state);
    const box = el("div", "farma-capacity farma-cozy");
    box.dataset.cozy = String(cozy.points);
    box.dataset.cozyLevel = String(cozy.level);
    box.append(el("span", "", cozyLine(cozy)));
    const bar = el("i", "farma-capacity-bar");
    const fill = el("b");
    const share = cozy.next === null ? 1 : (cozy.points - cozy.from) / Math.max(1, cozy.next - cozy.from);
    fill.style.width = `${Math.min(100, Math.round(share * 100))}%`;
    bar.append(fill);
    box.append(
      bar,
      el("span", "farma-cozy-hint", "Przytulności dodają ozdoby domu i rośliny w doniczkach (im większe, tym więcej)."),
    );
    return box;
  }

  const say = (result, okText) => {
    if (result.ok) {
      if (okText) ctx.toast(okText);
      ctx.play("zakup");
    } else ctx.toast(reasonText(result.reason));
    ctx.refresh();
    return result.ok;
  };

  // ---------- Poranek i sen ----------

  // Arkusz „Dzień dobry!”: wiersze poranka z ikonkami, listy od przyjaciół, urodziny, goście.
  function morning(events, { onClose } = {}) {
    const state = ctx.state();
    const content = el("div", "farma-morning");
    const list = el("ul", "farma-lines");
    const letters = [];
    for (const line of morningLines(events)) {
      const item = el("li");
      item.dataset.icon = line.icon;
      // Ikona | tekst (siatka `.farma-lines li` — 28 px i reszta; bez finishRow, który zbiera spany w jedną kolumnę).
      // Rysowane ikonki SVG (etap P9 — bez emoji); pogoda — rysunek z płótna, jak w nagłówku.
      const icon =
        line.icon === "weather"
          ? el("span", "farma-line-icon farma-svg")
          : svgSpan(morningIcon(line, { big: true }), "farma-line-icon farma-svg");
      if (line.icon === "weather") icon.append(weatherPic(line.weather, 28));
      item.append(icon, el("span", "", line.text));
      list.append(item);
      if (line.letter) letters.push(line.letter);
    }
    // Urodziny przyjaciół (etap 3, P3): dziś — balonik, jutro — prezent (rysowane ikonki SVG).
    for (const line of birthdayLines(state)) {
      const item = el("li", "farma-birthday");
      item.dataset.birthday = line.id;
      item.dataset.when = line.icon === "balloon" ? "dzis" : "jutro";
      const icon = el("span", "farma-line-icon farma-svg");
      icon.innerHTML = line.icon === "balloon" ? balloonIcon({ big: true }) : giftIcon({ big: true });
      item.append(icon, el("span", "", line.text));
      list.append(item);
    }
    // Wędrowni goście (etap P5a): kto jest na Placu wędrowców, kto jutro przyjeżdża (ikonka wozu SVG).
    for (const line of wandererLines(state)) {
      const item = el("li", "farma-wanderer-line");
      item.dataset.wanderer = line.id;
      item.dataset.when = line.when;
      item.append(svgSpan(wagonIcon({ big: true }), "farma-line-icon farma-svg"), el("span", "", line.text));
      list.append(item);
    }
    // Listy od przyjaciół (jedna linijka na osobę: „Poczta: 2 listy od Klementyny!”) i nowa prośba na tablicy
    // (etap 3, P4a) — rysowane ikonki SVG.
    const senders = new Map();
    for (const event of events)
      if (["friendLetter", "familyRecipe"].includes(event.type) && FRIENDS[event.who])
        senders.set(event.who, (senders.get(event.who) || 0) + 1);
    for (const [who, count] of senders) {
      const item = el("li", "farma-friend-letter-line");
      item.dataset.who = who;
      const what = count > 1 ? `${count} ${plural(count, ["list", "listy", "listów"])}` : "list";
      item.append(
        svgSpan(letterIcon({ big: true }), "farma-line-icon farma-svg"),
        el("span", "", `Poczta: ${what} od ${FRIEND_GENITIVE[who]}!`),
      );
      list.append(item);
    }
    // Spadek przyjaźni (etap P4c): jedna linijka na wszystkie osoby, które dziś straciły płatek.
    for (const event of events) {
      if (event.type !== "friendDecay") continue;
      const text = decayMorningText(event);
      if (!text) continue;
      const item = el("li", "farma-decay-line");
      item.dataset.decay = event.who.join(" ");
      item.append(svgSpan(giftIcon({ big: true }), "farma-line-icon farma-svg"), el("span", "", text));
      list.append(item);
    }
    // Odwiedziny przyjaciół na farmie (etap P4b): po linijce na gościa (kwiatek przyjaźni SVG).
    for (const event of events) {
      if (event.type !== "visit") continue;
      const text = visitMorningText(event);
      if (!text) continue;
      const item = el("li", "farma-visit-line");
      item.dataset.visit = event.who;
      item.append(svgSpan(flowerIcon(undefined, { big: true }), "farma-line-icon farma-svg"), el("span", "", text));
      list.append(item);
    }
    // Kózka-pomocnica (etap P4b-2): co zebrała z pola do skrzyni w domu.
    for (const event of events) {
      if (event.type !== "helperGoat") continue;
      const text = helperGoatMorningText(event);
      if (!text) continue;
      const item = el("li", "farma-helper-line");
      item.append(svgSpan(checkIcon({ big: true }), "farma-line-icon farma-svg"), el("span", "", text));
      list.append(item);
    }
    // Koza Kamerdyner w domu (nagroda eventu, sim/lodger.js): podlane grządki, znaczki albo nasiona na tacy.
    for (const event of events) {
      if (event.type !== "lodger") continue;
      const text = lodgerMorningText(event);
      if (!text) continue;
      const item = el("li", "farma-lodger-line");
      item.append(svgSpan(checkIcon({ big: true }), "farma-line-icon farma-svg"), el("span", "", text));
      list.append(item);
    }
    for (const event of events) {
      if (event.type !== "request") continue;
      const text = requestMorningText(state, event);
      if (!text) continue;
      const item = el("li", "farma-request-line");
      item.dataset.request = event.id;
      item.append(svgSpan(heartIcon({ big: true }), "farma-line-icon farma-svg"), el("span", "", text));
      list.append(item);
    }
    // Bieżące zadanie od Wujka Romana (samouczek — sim/tutorial.js).
    const goal = currentGoal(state);
    if (goal) {
      const item = el("li", "farma-goal");
      item.dataset.goal = goal.id;
      item.append(
        svgSpan(targetIcon({ big: true }), "farma-line-icon farma-svg"),
        el("span", "", `Zadanie od Wujka Romana: ${goal.text}.`),
      );
      list.append(item);
    }
    content.append(list);
    // Ćmy z nocy z latarenką (Las za farmą, L5): rysunki, „Nowa w albumie!” i przycisk „Album ciem” (ui/forest-sheets.js;
    // „Wróć” z albumu — z powrotem do tej karty).
    for (const event of events)
      if (event.type === "moths" && event.list?.length && ctx.forest)
        content.append(ctx.forest.mothsCard(event, { onBack: () => morning(events, { onClose }) }));
    for (const letter of letters) {
      const card = el("article", "farma-letter");
      card.dataset.letter = letter.id;
      card.append(el("h3", "", letter.title), el("p", "", letter.text));
      // Etap 4 (KU2): list z Zeszytem — przepisy na start.
      if (letter.notebook)
        card.append(
          el(
            "p",
            "farma-gift",
            `W kopercie: Zeszyt z przepisami — ${START_RECIPES.map((id) => recipeById(id).name).join(" i ")}`,
          ),
        );
      // Las za farmą (L6): w kopercie leśny przepis (już w Książce kucharskiej).
      if (letter.recipe && recipeById(letter.recipe))
        card.append(
          el("p", "farma-gift", `W kopercie: przepis — ${recipeById(letter.recipe).name} (w Książce kucharskiej)`),
        );
      const gift = Object.entries(letter.gift);
      if (gift.length)
        card.append(
          el(
            "p",
            "farma-gift",
            `W kopercie: ${gift.map(([key, count]) => `${count} × ${itemInfo(key).name}`).join(", ")}`,
          ),
        );
      content.append(card);
    }
    for (const letter of friendLetterCards(events)) {
      const card = el("article", `farma-letter is-friend${letter.postcard ? " is-postcard" : ""}`);
      card.dataset.friendLetter = letter.id;
      const title = el("h3", "farma-letter-title");
      title.append(svgSpan(letterIcon()), el("span", "", letter.title));
      card.append(title, el("p", "", letter.text), el("p", "farma-letter-sign", letter.sign));
      if (letter.gift) card.append(el("p", "farma-gift", letter.gift));
      if (letter.gain) card.append(el("p", "farma-gift farma-letter-gain", letter.gain));
      // Listek do Sowiego Drzewka (P8): rysowany listek i dopisek.
      if (letter.leaf) {
        const leafLine = el("p", "farma-letter-leaf");
        leafLine.append(svgSpan(leafIcon()), el("span", "", letter.leaf));
        card.append(leafLine);
      }
      content.append(card);
    }
    return show({
      title: `Poranek · ${dayLabel(state.day)}`,
      content,
      className: "is-morning",
      actions: [{ label: "Do pracy!", primary: true, onClick: (done) => done() }],
      onClose,
    });
  }

  // Arkusz „Kończysz dzień?”: podsumowanie dnia, wybór miejsca do spania, „Śpij” / „Jeszcze nie”.
  function sleep() {
    const state = ctx.state();
    const content = el("div", "farma-sleep");
    const list = el("ul", "farma-lines");
    for (const text of sleepSummary(state, { cozy: Boolean(ctx.cozy?.()) })) list.append(el("li", "", text));
    content.append(list);
    // Wybór miejsca do spania (meble z Przytulnego Gniazdka) — gdy jest z czego wybierać.
    const owned = state.decor.owned.filter((key) => DECOR[key]?.slot === "spanie");
    if (owned.length > 1) {
      const choose = el("div", "farma-decor");
      choose.append(el("span", "farma-note", "Miejsce do spania:"));
      for (const key of owned) {
        const chip = button(
          DECOR[key].name,
          () => {
            setDecor(state, key);
            ctx.refresh();
            sleep();
          },
          { data: { decor: key } },
        );
        chip.setAttribute("aria-pressed", String(state.decor.spanie === key));
        choose.append(chip);
      }
      content.append(choose);
    }
    const days = forecastDays(state);
    if (days.length > 1) {
      const tomorrow = WEATHERS[days[1].weather];
      const line = el("p", "farma-forecast-line");
      line.dataset.forecast = days[1].weather;
      line.append(weatherPic(days[1].weather, 24), ` Humbak w telewizorze: „Jutro ${tomorrow.name.toLowerCase()}”`);
      content.append(line);
    }
    return show({
      title: "Kończysz dzień?",
      content,
      className: "is-sleep",
      actions: [
        { label: "Jeszcze nie", onClick: (done) => done() },
        {
          label: "Śpij",
          primary: true,
          onClick: (done) => {
            done();
            ctx.onSleep();
          },
        },
      ],
    });
  }

  // ---------- Plecak ----------

  // Arkusz plecaka: pasek zapełnienia, rzeczy w grupach, „Weź” przy nasionach, sadzonkach, nawozach i urządzeniach.
  function bag() {
    const state = ctx.state();
    const content = el("div", "farma-bag");
    const status = bagStatus(state);
    content.append(capacity("Plecak", slotsUsed(state.bag), bagCapacity(state), status));
    if (status === "pelny")
      content.append(el("p", "farma-warn", "Plecak pełny! Sprzedaj plony albo odłóż je do skrzyni."));
    const bigger = status === "ok" ? null : biggerNote("plecak");
    if (bigger) content.append(bigger);
    content.append(
      el("p", "farma-note", "Stos ma do 99 sztuk. „Weź” — nasiona do siewu, nawóz i urządzenie na grządkę."),
    );
    const groups = groupItems(state.bag);
    if (!groups.length) {
      const list = el("ul", "farma-items");
      list.append(el("li", "farma-empty", "Pusto. Nasiona kupisz w Kozim Sklepiku w Sowiogrodzie."));
      content.append(list);
    }
    for (const { group, keys } of groups) {
      const section = el("section", "farma-group");
      section.dataset.group = group.id;
      section.append(el("h3", "", group.name));
      const list = el("ul", "farma-items");
      for (const key of keys) {
        const info = itemInfo(key);
        const item = el("li", "farma-item");
        item.dataset.item = key;
        const name = el("span", "farma-item-name", info.name);
        const winter = info.kind === "nasiona" ? winterMark(info.id) : null;
        if (winter) name.append(winter);
        item.append(itemPic(key), name, el("strong", "", `× ${state.bag[key]}`));
        // Mrozy (Analiza 14, M1): Słomiany kapturek bierze się na pasek jak nawóz.
        const usable = ["nasiona", "sadzonka", "nawoz", "okrycie", "zraszacz", "strach"].includes(info.kind);
        if (usable) {
          item.append(
            button(
              "Weź",
              () => {
                ctx.pick(key);
                close();
              },
              { data: { pick: key } },
            ),
          );
        }
        list.append(finishRow(item));
      }
      section.append(list);
      content.append(section);
    }
    const premium = Object.entries(state.premium.tools);
    if (premium.length) {
      const box = el("div", "farma-premium");
      box.append(el("h3", "", "Narzędzia za Wypluffki"));
      for (const [id, left] of premium) {
        const on = !state.premium.off.includes(id);
        const info = PREMIUM_TOOLS[id];
        const row = el("div", "farma-item");
        row.append(
          picture(info ? ctx.items.toolCanvas(info.tool, info.level, id, px()) : null),
          el("span", "farma-item-name", `${info?.name || id}: zostało ${left} użyć`),
        );
        row.append(
          button(on ? "Wyłącz" : "Włącz", () => {
            setPremium(state, id, !on);
            bag();
          }),
        );
        box.append(finishRow(row));
      }
      content.append(box);
    }
    // Album ciem (Las za farmą, L5) — z plecaka, gdy Las jest otwarty („Wróć” — z powrotem do plecaka).
    if (ctx.forest && forestOpen(state)) {
      const row = el("div", "farma-item farma-album-row");
      row.append(
        picture(ctx.items.mothCanvas("pizamowa", px(), albumCount(state) === 0)),
        el("span", "farma-item-name", `Album ciem: ${albumCount(state)} z ${MOTH_IDS.length}`),
        button("Otwórz", () => ctx.forest.album({ onBack: () => bag() }), { data: { album: "" } }),
      );
      content.append(finishRow(row));
    }
    return show({
      title: "Plecak",
      content,
      className: "is-bag",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // ---------- Prognoza i mapa ----------

  /**
   * Kalendarz w Sowim Domu (uwaga użytkownika z 2026-12-02: „W Sowim Domu ma być kalendarz w którym będzie widoczne
   * jaki jest dzień i kiedy będzie zmiana pory roku.”): dzień, pora roku i rok, ile dni do następnej pory roku (i od
   * którego dnia), najbliższy festyn i siatka dni tej pory roku — dziś w złotej ramce, minione przygaszone, festyn
   * z namiotem, ostatni dzień ze strzałką do następnej pory roku.
   */
  function calendar() {
    const state = ctx.state();
    const { season, seasonDay, year } = calendarOf(state.day);
    const next = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
    const left = SEASON_DAYS - seasonDay + 1;
    const content = el("div", "farma-calendar");
    content.append(el("p", "farma-calendar-today", `${dayLabel(state.day)} — ${seasonDay}. dzień pory roku`));
    const change = el(
      "p",
      "farma-calendar-change",
      left === 1
        ? `Jutro zaczyna się ${SEASON_NAMES[next].toLowerCase()} (dzień ${state.day + 1})!`
        : `${SEASON_NAMES[next]} za ${left} dni — od dnia ${state.day + left}.`,
    );
    change.dataset.calendarChange = String(left);
    content.append(change);
    const festival =
      seasonDay < FESTIVAL_DAY
        ? `${FESTIVALS[season]}: ${FESTIVAL_DAY - seasonDay === 1 ? "jutro" : `za ${FESTIVAL_DAY - seasonDay} dni`} (${FESTIVAL_DAY}. dzień pory roku).`
        : seasonDay === FESTIVAL_DAY
          ? `${FESTIVALS[season]}: dziś! Stragan w porcie zamienił się w stoisko festynu.`
          : `${FESTIVALS[next]}: za ${left + FESTIVAL_DAY - 1} dni (${FESTIVAL_DAY}. dzień następnej pory roku).`;
    const festivalNote = el("p", "farma-note farma-calendar-festival");
    festivalNote.append(svgSpan(tentIcon()), ` ${festival}`);
    content.append(festivalNote);
    const grid = el("ol", "farma-calendar-grid");
    grid.setAttribute("aria-label", `${SEASON_NAMES[season]}: dni 1–${SEASON_DAYS}`);
    const seasonStart = state.day - seasonDay + 1;
    const visits = visitsFor(state, seasonStart, seasonStart + SEASON_DAYS - 1);
    for (let day = 1; day <= SEASON_DAYS; day += 1) {
      const cell = el("li", "farma-calendar-day", String(day));
      if (day < seasonDay) cell.classList.add("is-past");
      if (day === seasonDay) {
        cell.classList.add("is-today");
        cell.dataset.calendarToday = String(day);
        cell.setAttribute("aria-current", "date");
      }
      if (day === FESTIVAL_DAY) {
        cell.classList.add("is-festival");
        cell.title = FESTIVALS[season];
        cell.append(svgSpan(tentIcon(), "farma-calendar-tent"));
      }
      if (day === SEASON_DAYS) cell.title = `Jutro: ${SEASON_NAMES[next]}`;
      // Urodziny znanych przyjaciół (etap 3, P3): mały balonik w rogu dnia.
      const birthdays = birthdayFriends(state, state.day - seasonDay + day);
      if (birthdays.length) {
        cell.classList.add("is-birthday");
        cell.dataset.birthday = birthdays.join(" ");
        const names = birthdays.map((id) => FRIENDS[id].name).join(", ");
        cell.title = cell.title ? `${cell.title} · Urodziny: ${names}` : `Urodziny: ${names}`;
        const balloon = el("span", "farma-calendar-balloon");
        balloon.innerHTML = balloonIcon();
        cell.append(balloon);
      }
      // Wędrowni goście (etap P5a): wóz w rogu dnia, imię w podpowiedzi.
      const visit = visits.find(
        (item) => item.from <= state.day - seasonDay + day && item.to >= state.day - seasonDay + day,
      );
      if (visit) {
        cell.classList.add("is-visitor");
        cell.dataset.visitor = visit.who;
        const name = `Plac wędrowców: ${FRIENDS[visit.who].name}`;
        cell.title = cell.title ? `${cell.title} · ${name}` : name;
        const wagon = el("span", "farma-calendar-wagon");
        wagon.innerHTML = wagonIcon();
        cell.append(wagon);
      }
      grid.append(cell);
    }
    content.append(grid);
    // Najbliższe urodziny znanych przyjaciół (etap 3, P3).
    const upcoming = nextBirthdaysText(state);
    if (upcoming) {
      const line = el("p", "farma-note farma-calendar-birthdays");
      line.innerHTML = balloonIcon();
      line.append(el("span", "", upcoming));
      content.append(line);
    }
    // Najbliżsi wędrowni goście (etap P5a).
    const guests = nextVisitorsText(state);
    if (guests) {
      const line = el("p", "farma-note farma-calendar-visitors");
      line.innerHTML = wagonIcon();
      line.append(el("span", "", guests));
      content.append(line);
    }
    content.append(
      el(
        "p",
        "farma-note",
        `Rok ${year}. Pora roku trwa ${SEASON_DAYS} dni, a rok — ${SEASON_DAYS * SEASONS.length} dni (wiosna, lato, jesień, zima).`,
      ),
    );
    return show({
      title: `Kalendarz · ${SEASON_NAMES[season]}`,
      content,
      className: "is-calendar",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // Arkusz prognozy pogody (dziś, z dużym pokojem — jutro, z anteną — 3 dni).
  function forecast() {
    const state = ctx.state();
    const content = el("div", "farma-forecast");
    const days = forecastDays(state);
    const row = el("ul", "farma-days");
    for (const day of days) {
      const weather = WEATHERS[day.weather];
      const item = el("li", "farma-forecast-day");
      item.append(
        (() => {
          const icon = el("span", "farma-day-icon");
          icon.dataset.pogoda = day.weather;
          icon.append(iconElement(ctx.items.weatherCanvas(day.weather, 44 * iconRatio()), 44));
          return icon;
        })(),
        el("strong", "", day.label),
        el("span", "", weather.name),
      );
      row.append(item);
    }
    content.append(row, el("p", "farma-note", WEATHERS[state.weather.today].text));
    // Mrozy (Analiza 14, M1): w ostatnim tygodniu jesieni i 1. dnia zimy — kiedy pierwszy mróz.
    const frost = frostForecast(state, { cozy: Boolean(ctx.cozy?.()) });
    if (frost) {
      const note = el("p", "farma-note farma-frost-note", frost);
      note.dataset.frost = "1";
      content.append(note);
    }
    if (days.length === 1)
      content.append(
        el("p", "farma-note", "Prognozę na jutro pokaże telewizor — przyjdzie z rozbudową domu (Stolarnia Puchacza)."),
      );
    return show({
      title: "Pogoda",
      content,
      className: "is-forecast",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // Arkusz mapy: farma, dom, szklarnia, Sowiogród i pralnia (przenosiny jednym stuknięciem), księga „Przyjaciele”…
  function map() {
    const state = ctx.state();
    const content = el("div", "farma-map");
    const places = [
      ["farma", "Farma", state.levels.zagroda ? "Pole, ogród, studnia i Zagroda." : "Pole, ogród i studnia."],
      ["dom", "Dom", "Sen, skrzynia i rośliny w doniczkach."],
      [
        "szklarnia",
        "Szklarnia",
        state.levels.szklarnia ? "Rośnie tu wszystko przez cały rok." : "W ruinie — naprawi ją Puchacz Bartek.",
      ],
      ["miasteczko", TOWN_NAME, "Sklepy, targ w porcie i tablica zamówień."],
      // Etap 4 (PR2): Pralnia pod Bąbelkiem na ulicy Sowiogrodu — Sówka staje przed jej drzwiami.
      [
        "pralnia",
        "Pralnia pod Bąbelkiem",
        laundryOpen(state)
          ? "Kosze z praniem od mieszkańców."
          : "Wkrótce otwarcie — stoi w Sowiogrodzie między Kuźnią a Placem wędrowców.",
      ],
      // Przychodnia „Anty-Bul” (2026-12-23): po liście Wujka — od razu do środka; wcześniej Sówka staje przed drzwiami.
      [
        "przychodnia",
        "Przychodnia „Anty-Bul”",
        clinicOpen(state)
          ? "Sześciu lekarzy, zabieg dnia i Karta Pacjenta."
          : "Wkrótce otwarcie — stoi w Sowiogrodzie zaraz za Pralnią.",
      ],
      // Las za farmą (Analiza 13, L6): po liście Wujka Sówka staje w Lesie przy furtce; wcześniej — opis.
      [
        "las",
        "Las za farmą",
        forestOpen(state)
          ? "Runo, chochliki Pracu Pracu i Album ciem."
          : "Za bramą w płocie — Wujek Roman napisze, kiedy można tam wejść.",
      ],
    ];
    const list = el("ul", "farma-places");
    for (const [id, label, text] of places) {
      const item = el("li");
      const go = button(
        label,
        () => {
          close();
          ctx.go(id);
        },
        { data: { place: id } },
      );
      // Rysowana ikonka miejsca (etap P9 — bez emoji): kłos, domek, szklarnia, domki miasteczka, pralka, świerczek.
      go.prepend(svgSpan(MAP_ICONS[id]()));
      item.append(go, el("span", "farma-note", text));
      list.append(finishRow(item));
    }
    content.append(list);
    // Księga „Przyjaciele” (etap 3, P2): kwiatki przyjaźni, urodziny i nagrody mieszkańców Sowiogrodu.
    const friendsButton = button(
      "Przyjaciele",
      () => {
        close();
        ctx.friends?.();
      },
      { data: { friends: "1" } },
    );
    const flower = el("span", "farma-svg");
    flower.innerHTML = flowerIcon(5);
    friendsButton.prepend(flower);
    const friendsRow = el("p", "farma-map-friends");
    friendsRow.append(friendsButton, el("span", "farma-note", "Kwiatki przyjaźni, urodziny i nagrody."));
    content.append(friendsRow);
    // Zadania od Wujka Romana (samouczek): zrobione z ✓, bieżące wyróżnione, następne — jeszcze ukryte.
    const done = state.tutorial.goals || [];
    const goal = currentGoal(state);
    const goals = el("ol", "farma-goals");
    for (const entry of GOALS) {
      if (!done.includes(entry.id) && entry !== goal) continue;
      const item = el("li", done.includes(entry.id) ? "is-done" : "is-current");
      item.append(svgSpan(done.includes(entry.id) ? doneIcon() : targetIcon()), ` ${entry.text}`);
      item.dataset.goal = entry.id;
      goals.append(item);
    }
    content.append(
      el("h3", "", goal ? "Zadania od Wujka Romana" : "Zadania od Wujka Romana — wszystkie zrobione!"),
      goals,
    );
    const prefs = el("div", "farma-prefs");
    const toggle = (label, key) => {
      const node = el("button", "sowie-ui-toggle");
      node.type = "button";
      node.dataset.pref = key;
      node.setAttribute("aria-pressed", String(state.prefs[key] !== false));
      node.innerHTML = `<span>${label}</span><span class="sowie-ui-switch" aria-hidden="true"></span>`;
      node.addEventListener("click", () => {
        state.prefs[key] = state.prefs[key] === false;
        node.setAttribute("aria-pressed", String(state.prefs[key] !== false));
        ctx.refresh();
      });
      return node;
    };
    prefs.append(
      toggle("Automatyczne narzędzie", "autoTool"),
      toggle("Strój dnia (czapka w śnieg, okulary w upał)", "outfit"),
    );
    content.append(prefs);
    return show({
      title: "Mapa",
      content,
      className: "is-map",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // ---------- Dom i szklarnia (wnętrza są scenami na płótnie — data/scenes.js; tu tylko skrzynia i opis ruiny) ----------

  /**
   * Skrzynia w domu (rozdz. 12): zawartość skrzyni („Do plecaka” i „Fruuu” — wyrzucenie stosu po potwierdzeniu)
   * i plecaka („Do skrzyni” — cały stos), paski zapełnienia obu i „Odłóż wszystkie plony” jednym stuknięciem.
   */
  function chest() {
    const state = ctx.state();
    const content = el("div", "farma-bag");
    content.append(
      capacity("Skrzynia", slotsUsed(state.chest), chestCapacity(state)),
      capacity("Plecak", slotsUsed(state.bag), bagCapacity(state), bagStatus(state)),
    );
    const bigger = [
      chestFree(state) <= BAG_WARN_FREE ? biggerNote("skrzynia") : null,
      bagStatus(state) === "ok" ? null : biggerNote("plecak"),
    ];
    content.append(...bigger.filter(Boolean));
    const section = (title, items, label, direction, empty) => {
      const box = el("section", "farma-group");
      box.dataset.side = direction;
      box.append(el("h3", "", title));
      const list = el("ul", "farma-items");
      const groups = groupItems(items);
      if (!groups.length) list.append(el("li", "farma-empty", empty));
      for (const { keys } of groups) {
        for (const key of keys) {
          const item = el("li", "farma-item");
          item.dataset.item = key;
          item.append(
            itemPic(key),
            el("span", "farma-item-name", itemInfo(key).name),
            el("strong", "", `× ${items[key]}`),
          );
          item.append(
            button(
              label,
              () => {
                say(moveChest(state, key, items[key], direction));
                chest();
              },
              { data: { move: `${direction}:${key}` } },
            ),
          );
          // „Fruuu” — każdy przedmiot ze skrzyni da się wyrzucić (najpierw pytanie, `discard`), oprócz nagrody eventu.
          if (direction === "do-plecaka" && !isKeepsake(key)) {
            const fly = button("Fruuu", () => discard(key), { data: { discard: key } });
            fly.classList.add("farma-discard-button");
            fly.setAttribute("aria-label", `Fruuu — wyrzuć ${itemInfo(key).name}`);
            item.append(fly);
          }
          list.append(finishRow(item));
        }
      }
      box.append(list);
      return box;
    };
    content.append(
      section("W skrzyni", state.chest, "Do plecaka", "do-plecaka", "Skrzynia jest pusta."),
      section("Możesz odłożyć", state.bag, "Do skrzyni", "do-skrzyni", "Plecak jest pusty."),
    );
    return show({
      title: "Skrzynia",
      content,
      className: "is-bag",
      actions: [
        {
          label: "Odłóż wszystkie plony",
          primary: true,
          onClick: () => {
            const result = storeAllCrops(state);
            const rest = result.left ? ` Skrzynia pełna — w plecaku zostało: ${result.left}.` : "";
            ctx.toast(
              result.ok
                ? `Odłożone do skrzyni: ${result.moved}.${rest}`
                : result.reason === "skrzynia-pelna"
                  ? reasonText(result.reason)
                  : "Nie ma plonów do odłożenia.",
            );
            ctx.refresh();
            chest();
          },
        },
        { label: "Zamknij", onClick: (done) => done() },
      ],
    });
  }

  /**
   * Pytanie przed wyrzuceniem stosu ze skrzyni (uwaga użytkownika z 2026-12-06, tekst pytania dosłownie od
   * właściciela): „Czy na pewno kcesz zrupić Fruuu [nazwa]?”. „Nie, zostaw” (wyróżniony — fokus na nim) wraca do
   * skrzyni bez zmian, „Fruuu!” wyrzuca cały stos (`discardFromChest`) i też wraca do skrzyni.
   */
  function discard(key) {
    const state = ctx.state();
    const count = state.chest[key] || 0;
    if (!count) return chest();
    const name = itemInfo(key).name;
    const content = el("div", "farma-discard");
    content.dataset.discardItem = key;
    const row = el("div", "farma-discard-row");
    row.append(itemPic(key), el("p", "farma-discard-question", `Czy na pewno kcesz zrupić Fruuu ${name}?`));
    content.append(row, el("p", "farma-note", `W skrzyni: × ${count}. Cały stos odleci i już nie wróci.`));
    return show({
      title: "Fruuu?",
      content,
      className: "is-discard",
      actions: [
        { label: "Nie, zostaw", primary: true, data: { discardCancel: key }, onClick: () => chest() },
        {
          label: "Fruuu!",
          data: { discardConfirm: key },
          onClick: () => {
            const result = discardFromChest(ctx.state(), key);
            if (result.ok) {
              ctx.toast(`Fruuu! Odleciało ze skrzyni: ${name} × ${result.count}.`);
              ctx.play("lisc", { volume: 0.5, pitch: 0.8 });
            } else ctx.toast(reasonText(result.reason));
            ctx.refresh();
            chest();
          },
        },
      ],
    });
  }

  /**
   * Skrzynka sprzedaży na podwórku (uwaga użytkownika z 2026-12-06: przy przeciąganiu palcem zdarzało się przypadkiem
   * przesunąć po skrzynce i sprzedać plony, które miały zostać). Stuknięcie skrzynki niczego już nie sprzedaje — otwiera
   * to okno: plony z plecaka z ceną za sztukę i „Do skrzynki” (cały stos), niżej to, co już czeka w skrzynce, z kwotą
   * na rano i „Wyjmij” (do nocy można się rozmyślić), na dole „Sprzedaj wszystkie plony” i „Zostaw”.
   */
  function shipBox() {
    const state = ctx.state();
    const content = el("div", "farma-shop farma-shipbox");
    content.append(
      el(
        "p",
        "farma-note",
        "Plony w skrzynce sprzedadzą się w nocy — Dziupaki będą rano. Do wieczora możesz je jeszcze wyjąć.",
      ),
    );
    const crops = boxCrops(state);
    const bagBox = el("section", "farma-group");
    bagBox.dataset.side = "plecak";
    bagBox.append(el("h3", "", "Plony w plecaku"));
    const bagList = el("ul", "farma-items");
    if (!crops.length) bagList.append(el("li", "farma-empty", "Nie masz plonów do sprzedania."));
    for (const key of crops) {
      const item = el("li", "farma-item");
      item.dataset.item = key;
      item.append(
        itemPic(key),
        el("span", "farma-item-name", itemInfo(key).name),
        el("span", "farma-price", `${dziupaki(sellPrice(state, key, "skrzynka"))} / szt. · × ${state.bag[key]}`),
        button(
          "Do skrzynki",
          () => {
            const result = shipToBox(ctx.state(), key, ctx.state().bag[key] || 0);
            if (result.ok) ctx.play("zakup");
            else ctx.toast(reasonText(result.reason));
            ctx.refresh();
            shipBox();
          },
          { data: { ship: key } },
        ),
      );
      bagList.append(finishRow(item));
    }
    bagBox.append(bagList);
    const boxed = Object.keys(state.box).sort();
    const boxBox = el("section", "farma-group");
    boxBox.dataset.side = "skrzynka";
    boxBox.append(el("h3", "", boxed.length ? `W skrzynce — rano: ${dziupaki(boxValue(state))}` : "W skrzynce"));
    const boxList = el("ul", "farma-items");
    if (!boxed.length) boxList.append(el("li", "farma-empty", "Skrzynka jest pusta."));
    for (const key of boxed) {
      const item = el("li", "farma-item");
      item.dataset.boxItem = key;
      item.append(
        itemPic(key),
        el("span", "farma-item-name", itemInfo(key).name),
        el(
          "span",
          "farma-price",
          `× ${state.box[key]} · ${dziupaki(sellPrice(state, key, "skrzynka") * state.box[key])}`,
        ),
        button(
          "Wyjmij",
          () => {
            const result = takeFromBox(ctx.state(), key);
            if (!result.ok) ctx.toast(reasonText(result.reason));
            ctx.refresh();
            shipBox();
          },
          { data: { unship: key } },
        ),
      );
      boxList.append(finishRow(item));
    }
    boxBox.append(boxList);
    content.append(bagBox, boxBox);
    return show({
      title: "Skrzynka sprzedaży",
      content,
      className: "is-shop is-shipbox",
      actions: [
        { label: "Zostaw", data: { shipCancel: "1" }, onClick: (done) => done() },
        {
          label: "Sprzedaj wszystkie plony",
          primary: true,
          // Składniki z Zagrody (etap 4, Z1) tylko pojedynczo — zostają na gotowanie.
          disabled: !crops.some((key) => !isAnimalGoods(key)),
          data: { shipAll: "1" },
          onClick: () => {
            const result = shipAllToBox(ctx.state());
            if (result.ok) {
              ctx.toast(`Plony w skrzynce sprzedaży (${result.pieces}) — Dziupaki będą rano.`);
              ctx.play("zakup");
            } else ctx.toast("Nie masz plonów do sprzedania.");
            ctx.refresh();
            shipBox();
          },
        },
      ],
    });
  }

  /** Szklarnia w ruinie (przed naprawą w Stolarni) — opis; po naprawie drzwi prowadzą do wnętrza. */
  function greenhouse() {
    const content = el("div", "farma-greenhouse");
    content.append(
      el(
        "p",
        "",
        "Szklarnia ma dziurę w dachu i zbite szyby. Puchacz Bartek naprawi ją w Stolarni w Sowiogrodzie (15 dowolnych warzyw i trochę Dziupaków).",
      ),
    );
    return show({ title: "Szklarnia", content, actions: [{ label: "Zamknij", onClick: (done) => done() }] });
  }

  // ---------- Miasteczko i sklepy ----------

  // Sklepy otwiera się z ulicy Sowiogrodu (scena na płótnie — data/town.js); „Wróć na ulicę” zamyka arkusz.
  const back = { label: "Wróć na ulicę", onClick: (done) => done() };

  /** Plony z kosztu (`items`, `anyCategory`) jako tekst: „1 × Dynia”, „3 dowolnych kwiatów”. → lista. */
  function itemsText(cost) {
    const parts = [];
    for (const [key, count] of Object.entries(cost?.items || {})) parts.push(`${count} × ${itemInfo(key).name}`);
    const names = { warzywo: "warzyw", kwiat: "kwiatów", owoc: "owoców", egzotyczna: "roślin szklarniowych" };
    for (const [category, count] of Object.entries(cost?.anyCategory || {}))
      parts.push(`${count} dowolnych ${names[category] || category}`);
    return parts;
  }

  // Cena ulepszenia: „Gotowe jutro rano”, „Najwyższy poziom” albo Dziupaki + plony.
  function costText(offer) {
    if (offer.pending) return "Gotowe jutro rano";
    if (offer.max) return "Najwyższy poziom";
    return [dziupaki(offer.cost?.money ?? offer.price), ...itemsText(offer.cost)].join(" + ");
  }

  /**
   * Po zakupie przedmiotu (nasiona, nawóz, urządzenie): komunikat „Kupione: 5 × … — w plecaku.”, a kupione nasiona od
   * razu wybrane na pasku (uwaga testera z 2026-12-01: po „×5” nie było widać, że nasiona są w plecaku).
   */
  /**
   * Blokada zakupu przy pełnym plecaku (uwaga użytkownika z 2026-12-02: „jak ma pełen plecak i zakupuje ziarna to
   * pobiera Dziupaki ale nasion nie ma w plecaku ani skrzyni”): przycisk przedmiotu, który się nie zmieści (`canAdd`
   * — nowy stos albo stos ponad 99), jest nieaktywny z napisem „Brak miejsca”, a nad listą stoi ostrzeżenie. Zakup
   * zawsze liczy się na aktualnym stanie gry (`ctx.state()` w chwili stuknięcia, nie z chwili otwarcia arkusza), a `buy`
   * i tak sprawdza miejsce przed pobraniem Dziupaków.
   */
  function fitsBag(key, count) {
    return canAdd(ctx.state(), key, count);
  }

  // Notka „plecak pełny” nad listą sklepu, gdy żadna rzecz się nie zmieści.
  function fullBagNote(offers) {
    const blocked = offers.some((offer) => offer.kind === "item" && !fitsBag(offer.key, 1));
    if (!blocked) return null;
    const note = el(
      "p",
      "farma-warn",
      "Plecak pełny — nowe rzeczy się nie zmieszczą. Odłóż plony do skrzyni w domu albo sprzedaj je na targu.",
    );
    note.dataset.shopFull = "";
    return note;
  }

  // Przyciski „Kup” i „×5” (w kwiaciarni tylko „Kup”); `bought` — komunikat i wybór kupionych nasion na pasku.
  function buyButtons(shopId, offer, again) {
    const room1 = fitsBag(offer.key, 1);
    const room5 = fitsBag(offer.key, 5);
    const buyNow = (count) => bought(buy(ctx.state(), shopId, offer.key, count), offer) && again();
    const buttons = [
      button(room1 ? "Kup" : "Brak miejsca", () => buyNow(1), { disabled: !room1, data: { buy: offer.key } }),
    ];
    if (shopId !== "kwiaciarnia")
      buttons.push(button("×5", () => buyNow(5), { disabled: !room5, data: { buy5: offer.key } }));
    return buttons;
  }

  function bought(result, offer) {
    const ok = say(result, result.ok ? `Kupione: ${result.count} × ${itemInfo(offer.key).name} — w plecaku.` : "");
    if (ok && (offer.key.startsWith("nasiona:") || offer.key.startsWith("sadzonka:"))) ctx.pick(offer.key);
    return ok;
  }

  // Arkusz sklepu z ulicy (Kozi Sklepik, Warsztat, Stolarnia, Gniazdko…): powitanie, saldo, oferty w grupach.
  function store(shopId) {
    const state = ctx.state();
    const shop = SHOPS[shopId];
    const content = el("div", "farma-shop");
    content.append(
      el("p", "farma-npc", `${shop.npc}: „${shop.greetings[state.day % shop.greetings.length] || shop.text}”`),
    );
    content.append(el("p", "farma-note", `Masz: ${dziupaki(state.money)}`));
    const perk = perkNote(state, shopId);
    if (perk) content.append(perk);
    // Licznik Przytulności domu (decyzja właściciela z 2026-12-20): punkty, poziom 0–4 i kreska do następnego progu.
    if (shopId === "gniazdko") content.append(cozyMeter(state));
    if (shopId === "gniazdko")
      content.append(
        el(
          "p",
          "farma-note",
          "Część ozdób kupisz tu za Dziupaki. Inne to nagrody z wypraw albo rzeczy z Sowiego Butiku — gdy je zdobędziesz, ustawisz je tutaj.",
        ),
      );
    const list = el("ul", "farma-items");
    const all = shopOffers(state, shopId);
    // Przytulne Gniazdko: plecak, pasek i skrzynia na górze (od 2026-12-30, K35) — ginęły pod długą listą ozdób.
    const isGear = (offer) => shopId === "gniazdko" && offer.kind === "upgrade";
    const offers = [...all.filter(isGear), ...all.filter((offer) => !isGear(offer))];
    const full = fullBagNote(offers);
    if (full) content.append(full);
    if (!offers.length) list.append(el("li", "farma-empty", "Na razie nic tu nie ma."));
    let group = null;
    for (const offer of offers) {
      if (isGear(offer) && group !== "miejsca") {
        group = "miejsca";
        const heading = el("li", "farma-shop-group", "Plecak, pasek i skrzynia");
        heading.dataset.gearGroup = "";
        list.append(heading);
      }
      // Przytulne Gniazdko (F12): ozdoby w grupach — w domu, na farmie, w szklarni, w Sowiogrodzie.
      if (offer.kind === "decor") {
        const place = DECOR[offer.key]?.place || "dom";
        if (place !== group) {
          group = place;
          const heading = el("li", "farma-shop-group", DECOR_PLACES[place] || place);
          heading.dataset.decorGroup = place;
          list.append(heading);
        }
      }
      // Kozi Sklepik (Analiza 12, R3): nasiona w grupach miejsc uprawy, potem nawozy i (etap 4, KU2) „Do kuchni”.
      if (offer.group && offer.group !== group) {
        group = offer.group;
        const heading = el("li", "farma-shop-group", SEED_GROUPS[group] || SHOP_GROUP_NAMES[group] || "Nawozy");
        heading.dataset.seedGroup = group;
        list.append(heading);
      }
      const item = el("li", "farma-item");
      // Ozdoba spoza Dziupaków (F13): zamiast ceny — skąd ją wziąć („Nagroda z wypraw: pokonaj Ćmę Księżycową”).
      const elsewhere = offer.kind === "decor" && offer.source !== "dziupaki";
      if (offer.kind === "decor") item.dataset.decorSource = offer.source;
      const price = el(
        "span",
        "farma-price",
        offer.kind === "upgrade"
          ? costText(offer)
          : offer.owned
            ? elsewhere
              ? `Masz · ${DECOR_SOURCES[offer.source]?.label.toLowerCase() || ""}`
              : "Masz"
            : elsewhere
              ? [DECOR_SOURCES[offer.source]?.label, rewardHint(offer.key)].filter(Boolean).join(": ")
              : `${dziupaki(offer.price)}${state.bag[offer.key] ? ` · w plecaku: ${state.bag[offer.key]}` : ""}`,
      );
      if (!offer.owned && !offer.pending && !offer.max) strikeFull(price, offer.full);
      const name = el("span", "farma-item-name", offer.name);
      // Mrozy (Analiza 14, M1): śnieżynka przy nasionach roślin, które przetrwają zimę.
      const winter = offer.plant && offer.key.startsWith("nasiona:") ? winterMark(offer.plant) : null;
      if (winter) name.append(winter);
      item.append(offerPic(offer), name, price);
      if (offer.kind === "upgrade" && offer.quest && !offer.questDone) {
        // Analiza 12, R1: poziom z zadaniem (pole 16 × 10 i 18 × 10) — zamiast „Zamów” przycisk „Zadanie” (okno
        // „Powiększ” z kartą zadania Bartka; „Wróć” prowadzi z powrotem do Stolarni).
        const note = el("span", "farma-price farma-quest-note", "Najpierw zadanie od Bartka");
        note.dataset.questNote = offer.quest;
        item.append(
          note,
          button("Zadanie", () => ctx.expansion?.({ only: offer.id, onBack: () => store(shopId) }), {
            primary: true,
            data: { quest: offer.quest },
          }),
        );
      } else if (offer.kind === "upgrade") {
        item.append(
          button(
            "Zamów",
            () => {
              if (say(buy(ctx.state(), shopId, offer.key), "Zamówione — gotowe jutro rano!")) store(shopId);
            },
            { disabled: offer.pending || offer.max, data: { buy: offer.key } },
          ),
        );
      } else if (elsewhere && !offer.owned) {
        // Bez przycisku — tej ozdoby nie kupuje się w Gniazdku.
      } else if (offer.kind === "decor") {
        const slot = DECOR[offer.key]?.slot;
        const wearing = offer.owned && state.decor[slot] === offer.key;
        const where =
          { farma: "na farmie", szklarnia: "w szklarni", miasto: "w Sowiogrodzie" }[DECOR[offer.key]?.place] ||
          "w domu";
        item.append(
          button(
            wearing && slot !== "spanie" ? "Zdejmij" : offer.owned ? "Ustaw" : "Kup",
            () => {
              if (wearing && slot !== "spanie") say(clearDecor(ctx.state(), slot), `${offer.name} — schowane.`);
              else if (offer.owned) say(setDecor(ctx.state(), offer.key), `${offer.name} ${where}!`);
              else say(buy(ctx.state(), shopId, offer.key), `${offer.name} ${where}!`);
              store(shopId);
            },
            { disabled: wearing && slot === "spanie", data: { buy: offer.key } },
          ),
        );
      } else {
        item.append(...buyButtons(shopId, offer, () => store(shopId)));
      }
      list.append(finishRow(item));
    }
    content.append(list);
    // Etap 4 (KU3): przepisy do kuchni w sklepie mieszkańca (gdy w domu jest Kuchnia) — ui/kitchen.js.
    const recipes = ctx.recipeShop?.(shopId, { reopen: () => store(shopId) });
    if (recipes) content.append(recipes);
    return show({ title: shop.name, content, className: "is-shop", actions: [back] });
  }

  // Lista „Sprzedaj” (targ, kwiaciarnia) z cenami dnia; na targu rzeczy z Zagrody osobno na końcu.
  function sellList(place) {
    const state = ctx.state();
    const list = el("ul", "farma-items");
    // Etap 4 (Z2): na targu składniki z Zagrody i kłębki wełny w osobnej grupie „Z Zagrody” na końcu listy.
    const fromPen = (key) => place === "targ" && (isAnimalGoods(key) || key === "welna");
    const sorted = Object.keys(state.bag)
      .filter((key) => sellPrice(state, key, place) > 0)
      .sort();
    const keys = [...sorted.filter((key) => !fromPen(key)), ...sorted.filter(fromPen)];
    if (!keys.length) list.append(el("li", "farma-empty", "Nie masz nic, co tu kupią."));
    let penHeading = false;
    for (const key of keys) {
      if (fromPen(key) && !penHeading) {
        penHeading = true;
        const heading = el("li", "farma-shop-group", "Z Zagrody");
        heading.dataset.sellGroup = "zagroda";
        list.append(heading);
      }
      const info = itemInfo(key);
      const item = el("li", "farma-item");
      const hit = place === "targ" && state.market.hit === info.id;
      item.append(
        itemPic(key),
        el("span", "farma-item-name", `${info.name}${hit ? " · HIT DNIA" : ""}`),
        el("span", "farma-price", `${dziupaki(sellPrice(state, key, place))} / szt. · × ${state.bag[key]}`),
        button("Sprzedaj 1", () => say(sell(state, key, 1, place)) && (place === "targ" ? market() : florist()), {
          data: { sell: key },
        }),
      );
      list.append(finishRow(item));
    }
    return list;
  }

  // Arkusz targu w porcie: hit dnia, sprzedaż pojedynczo i „Sprzedaj wszystkie plony”.
  function market() {
    const state = ctx.state();
    const content = el("div", "farma-shop");
    const hit = plantById(state.market.hit);
    content.append(
      el("p", "farma-npc", `Henio: „${hit ? `Hit dnia: ${hit.name} — o połowę drożej!` : SHOPS.targ.greetings[0]}”`),
    );
    content.append(el("p", "farma-note", `Masz: ${dziupaki(state.money)}`));
    const bonus = perkNote(state, "targ", { sells: true });
    if (bonus) content.append(bonus);
    content.append(sellList("targ"));
    // Etap 4 (KU3): przysmaki z portu — przepisy u Henia.
    const recipes = ctx.recipeShop?.("targ", { reopen: () => market() });
    if (recipes) content.append(recipes);
    return show({
      title: SHOPS.targ.name,
      content,
      className: "is-shop",
      actions: [
        back,
        {
          label: "Sprzedaj wszystkie plony",
          primary: true,
          onClick: () => {
            const result = sellAll(state, "targ");
            if (result.ok) ctx.toast(`Sprzedane: ${result.count} · +${dziupaki(result.money)}`);
            else ctx.toast("Nie masz plonów do sprzedania.");
            if (result.ok) ctx.play("zakup");
            market();
          },
        },
      ],
    });
  }

  // Arkusz Kwiaciarni Płomykówki: sprzedaż kwiatów i sadzonki roślin domowych.
  function florist() {
    const state = ctx.state();
    const content = el("div", "farma-shop");
    content.append(el("p", "farma-npc", `Flora: „${SHOPS.kwiaciarnia.greetings[state.day % 2]}”`));
    content.append(el("h3", "", "Kupię od Ciebie"), sellList("kwiaciarnia"));
    content.append(el("h3", "", "Sadzonki do domu"));
    const perk = perkNote(state, "kwiaciarnia");
    if (perk) content.append(perk);
    const offers = shopOffers(state, "kwiaciarnia");
    const full = fullBagNote(offers);
    if (full) content.append(full);
    const list = el("ul", "farma-items");
    for (const offer of offers) {
      const item = el("li", "farma-item");
      item.append(
        itemPic(offer.key),
        el("span", "farma-item-name", offer.name),
        strikeFull(el("span", "farma-price", dziupaki(offer.price)), offer.full),
      );
      item.append(...buyButtons("kwiaciarnia", offer, () => florist()));
      list.append(finishRow(item));
    }
    content.append(list);
    // Etap 4 (KU3): herbatki i konfitury — przepisy u Flory.
    const recipes = ctx.recipeShop?.("kwiaciarnia", { reopen: () => florist() });
    if (recipes) content.append(recipes);
    return show({ title: SHOPS.kwiaciarnia.name, content, className: "is-shop", actions: [back] });
  }

  /**
   * Festyn (etap F8): w dzień festynu stragan i Henio otwierają ten arkusz — prośba gospodarza (co przynieść), nagroda
   * i „Oddaj” (raz na festyn), a niżej przejście do targu („Targ w porcie”).
   */
  function festival() {
    const state = ctx.state();
    const today = festivalToday(state);
    if (!today) return market();
    const content = el("div", "farma-shop farma-festival");
    content.append(el("p", "farma-npc", `${today.host}: „${today.text}”`));
    const wants = itemsText(today.wants).join(" + ");
    // Nagroda: Dziupaki + serduszka Rangi (rysowane SVG — etap P9) + rzeczy.
    const reward = el("span", "farma-price");
    if (today.done) reward.textContent = "Nagroda odebrana — dziękujemy!";
    else {
      reward.append(`Nagroda: ${dziupaki(today.reward.money)} + `, heartsNode(today.reward.hearts));
      for (const [key, count] of Object.entries(today.reward.items || {}))
        reward.append(` + ${count} × ${itemInfo(key).name}`);
    }
    const list = el("ul", "farma-items");
    const item = el("li", "farma-item");
    item.dataset.festival = today.id;
    item.append(
      picture(ctx.items.canvasFor(Object.keys(today.reward.items || {})[0] || "nawoz:teczowy", px())),
      el("span", "farma-item-name", `Przynieś: ${wants}`),
      reward,
      button(
        today.done ? "Oddane" : "Oddaj",
        () => {
          const result = joinFestival(state);
          if (result.ok) {
            ctx.toast(
              result.rankUp !== null
                ? `${today.name}: dziękujemy! Ranga Miasteczka ${result.rankUp}!`
                : `${today.name}: dziękujemy! +${dziupaki(today.reward.money)}`,
            );
            ctx.play("rekord");
          } else ctx.toast(result.reason === "brak-plonow" ? `Brakuje: ${wants}.` : reasonText(result.reason));
          ctx.refresh();
          festival();
        },
        { disabled: today.done, primary: !today.done, data: { join: today.id } },
      ),
    );
    list.append(finishRow(item));
    content.append(list);
    return show({
      title: today.name,
      content,
      className: "is-shop",
      actions: [back, { label: "Targ w porcie", onClick: () => market() }],
    });
  }

  /**
   * Tablica ogłoszeń. `wagon: true` — Wózek dostawczy Bartka na farmie (etap 3, P4b-2): te same zamówienia i prośba,
   * oddawane prosto z farmy przyciskiem „Bartek zawiezie!”; powrót zamyka okno.
   */
  function board({ wagon = false } = {}) {
    const state = ctx.state();
    const content = el("div", "farma-board");
    if (wagon) {
      content.dataset.wagon = "1";
      content.append(
        el("p", "farma-note farma-wagon-note", "Bartek: „Hu-hu! Daj, co trzeba — zawiozę prosto do Sowiogrodu.”"),
      );
    }
    const giveLabel = wagon ? "Bartek zawiezie!" : "Oddaj";
    const again = () => board({ wagon });
    // Ranga Miasteczka (serduszka za zamówienia) i dymek pogody — dawniej w arkuszu miasteczka.
    content.append(
      el(
        "p",
        "farma-note",
        `Ranga Miasteczka: ${rank(state)} · serduszka: ${state.town.hearts}${heartsToNext(state) !== null ? ` (do następnej: ${heartsToNext(state)})` : ""}. ${weatherQuip(state.weather.today)}`,
      ),
    );
    // Prośba od przyjaciela (etap 3, P4a): wyróżniona karteczka nad zamówieniami — najwyżej jedna naraz.
    const request = state.town.request;
    if (request && FRIENDS[request.who]) {
      const box = el("div", "farma-request");
      box.dataset.request = request.id;
      box.dataset.who = request.who;
      const title = el("p", "farma-request-title");
      title.append(svgSpan(heartIcon()), el("span", "", `Prośba od przyjaciela — ${FRIENDS[request.who].name}`));
      const row = el("li", "farma-item");
      row.append(
        itemPic(request.item),
        el("span", "farma-item-name", requestText(state, request)),
        el(
          "span",
          "farma-price",
          `${dziupaki(request.reward)} + ${request.hearts} serduszko Rangi + ${request.petals} płatki przyjaźni`,
        ),
        button(
          giveLabel,
          () => {
            const result = deliverRequest(ctx.state());
            if (result.ok) {
              ctx.toast(
                result.rankUp !== null
                  ? `Ranga Miasteczka ${result.rankUp}! Nowe sklepy i nasiona.`
                  : `${FRIENDS[request.who].short}: „Dziękuję, Sówko!” +${dziupaki(result.reward)} · +${result.friend?.added ?? 0} płatki przyjaźni`,
              );
              ctx.play("dzwonek");
            } else ctx.toast(reasonText(result.reason));
            ctx.refresh();
            again();
          },
          { primary: true, data: { requestGive: request.id } },
        ),
      );
      const rows = el("ul", "farma-items");
      rows.append(finishRow(row));
      box.append(title, rows);
      content.append(box);
    }
    const list = el("ul", "farma-items");
    if (!state.town.orders.length)
      list.append(el("li", "farma-empty", "Na razie brak zamówień — nowe pojawiają się rano."));
    for (const order of state.town.orders) {
      // Zamówienie na danie (KU5) — nazwa dania z katalogu (dowolna jakość); plon — nazwa rośliny.
      const dish = isDish(order.item);
      const name = dish ? itemInfo(order.item).name : plantById(order.item.split(":")[1])?.name;
      const item = el("li", "farma-item");
      if (dish) item.dataset.dishOrder = order.item;
      item.append(
        itemPic(order.item),
        el("span", "farma-item-name", `${order.name} prosi o ${order.count} × ${name || order.item} (${order.reason})`),
        priceWithHearts(dziupaki(order.reward), order.hearts),
        button(
          giveLabel,
          () => {
            const result = deliverOrder(state, order.id);
            if (result.ok)
              ctx.toast(
                result.rankUp !== null
                  ? `Ranga Miasteczka ${result.rankUp}! Nowe sklepy i nasiona.`
                  : `Dziękuję! +${dziupaki(result.reward)}`,
              );
            else ctx.toast(reasonText(result.reason));
            if (result.ok) ctx.play("dzwonek");
            if (wagon) ctx.refresh();
            again();
          },
          { data: { order: order.id } },
        ),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    // Etap 4 (PR7): na wózku Bartek zawiezie też gotowe kosze z Pralni pod Bąbelkiem (lista z ui/laundry.js przez ctx).
    const laundry = wagon ? ctx.wagonLaundry?.(again) : null;
    if (laundry) content.append(laundry);
    if (wagon)
      return show({
        title: "Wózek dostawczy Bartka",
        content,
        className: "is-shop",
        actions: [{ label: "Wróć na farmę", onClick: (done) => done() }],
      });
    return show({ title: SHOPS.tablica.name, content, className: "is-shop", actions: [back] });
  }

  // ---------- List z nagrodą eventu (Leszy) ----------

  /** List, z którym przychodzi strach z nagrody `key`; `where` — „plecak” albo „skrzynia” (gdzie czeka). */
  function rewardLetter(key, where) {
    const { title, text, sign, button: label } = REWARD_LETTERS[key];
    const card = el("article", "farma-letter is-friend is-reward");
    card.dataset.rewardLetter = key;
    card.append(
      iconElement(ctx.items.canvasFor(key, 120 * iconRatio()), 120, "farma-icon farma-reward-pic"),
      el("p", "", text),
      el("p", "farma-letter-sign", sign),
      el(
        "p",
        "farma-gift",
        `W paczce: ${itemInfo(key).name}. Czeka w ${where === "plecak" ? "plecaku" : "skrzyni w domu"}.`,
      ),
    );
    return show({
      title,
      content: card,
      actions: [{ label, primary: true, onClick: (done) => done() }],
    });
  }

  // ---------- Urządzenie na kafelku (stuknięcie zraszacza albo stracha) ----------

  /**
   * Przyciski okna urządzenia: „Przestaw” (okno się zamyka, następne stuknięcie kafelka to nowe miejsce — `ctx.move`),
   * „Zabierz do plecaka” i „Zamknij” (uwaga użytkownika z 2026-12-13: urządzeń nie dało się zdjąć ani przesunąć).
   */
  function deviceActions(areaId, index) {
    return [
      {
        label: "Przestaw",
        primary: true,
        data: { deviceMove: "1" },
        onClick: (done) => {
          done();
          ctx.move(areaId, index);
        },
      },
      {
        label: "Zabierz do plecaka",
        data: { devicePick: "1" },
        onClick: (done) => {
          const result = pickUp(ctx.state(), areaId, index);
          ctx.toast(result.ok ? `${itemInfo(result.key).name} w plecaku.` : reasonText(result.reason));
          done();
        },
      },
      { label: "Zamknij", onClick: (done) => done() },
    ];
  }

  // Dymek urządzenia na kafelku (zraszacz, strach): opis i „Przestaw” / „Zabierz do plecaka”.
  function device(areaId, index) {
    const key = tilesOf(ctx.state().areas[areaId])[index]?.obj;
    if (!key) return null;
    const content = el("div", "farma-info-box");
    content.append(
      el("p", "farma-info", deviceText(key)),
      el(
        "p",
        "farma-note",
        "„Przestaw” — potem stuknij nowe miejsce. „Zabierz do plecaka” — postawisz go znowu z plecaka.",
      ),
    );
    return show({
      title: itemInfo(key).name,
      content,
      className: "is-info is-device",
      actions: deviceActions(areaId, index),
    });
  }

  // ---------- Opis kafelka (przytrzymanie) ----------

  // Dymek kafelka po przytrzymaniu (`tileInfo`), przy roślinie — „Wykop”.
  function info(areaId, index) {
    const state = ctx.state();
    const text = tileInfo(state, areaId, index, { cozy: Boolean(ctx.cozy?.()) });
    if (!text) return null;
    const tile = tilesOf(state.areas[areaId])[index];
    const actions = [{ label: "Zamknij", onClick: (done) => done() }];
    if (tile?.plant) {
      actions.unshift({
        label: "Wykop",
        onClick: (done) => {
          const result = uproot(state, areaId, index);
          ctx.toast(result.ok ? `${itemInfo(result.key).name} wraca do plecaka.` : reasonText(result.reason));
          done();
        },
      });
    }
    if (tile?.obj) actions.unshift(...deviceActions(areaId, index).slice(0, 2));
    const content = el("div", "farma-info-box");
    content.append(el("p", "farma-info", text));
    if (tile?.plant)
      content.append(
        el(
          "p",
          "farma-note",
          plantById(tile.plant)?.category === "zagroda"
            ? "„Wykop” — roślinka wraca do plecaka jako sadzonka (to, co już urosło, przepada)."
            : "„Wykop” — roślina wraca do plecaka jako nasiono (to, co już urosło, przepada).",
        ),
      );
    return show({
      title: AREAS[areaId]?.name || "Kafelek",
      content,
      className: "is-info",
      actions,
    });
  }

  return {
    morning,
    sleep,
    bag,
    forecast,
    calendar,
    map,
    chest,
    discard,
    rewardLetter,
    shipBox,
    greenhouse,
    store,
    market,
    festival,
    florist,
    board,
    info,
    device,
    close,
    /** Okno arkusza (wspólne dla arkuszy kopalni — ui/mine-sheets.js): jedno naraz. */
    show,
    isOpen: () => Boolean(open),
    act: (areaId, index, options) => autoAct(ctx.state(), areaId, index, options),
  };
}
