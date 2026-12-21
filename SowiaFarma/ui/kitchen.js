// Sowia Farma — arkusze Kuchni (etap 4, KU2; Analiza 10, rozdz. 4 i 7.1). „Kuchnia” (stuknięcie kuchenki albo stołu
// w pokoju Kuchnia): przełącznik „Najlepsze składniki”, przycisk „Książka kucharska” i karty znanych przepisów
// w grupach — ikona dania w jakości, jaka teraz wyjdzie, nazwa, składniki jako znaczki „mam/trzeba” (brakujące —
// szare), bonus na wyprawę dla tej jakości, cena u Henia i przyciski „Gotuj”, „×5”, „Ile się da”. Gotowanie od razu
// (czyste funkcje z sim/kitchen.js), po nim karta podskakuje z parą nad ikoną. „Książka kucharska”: wszystkie przepisy
// — znane z „Znasz”, nieznane wyszarzone z podpowiedzią, skąd je wziąć.
import { dziupaki, plural, reasonText } from "../config.js";
import { gladeById } from "../data/forest.js";
import { FRIEND_GENITIVE } from "../data/friends.js";
import { itemInfo } from "../data/items.js";
import { SHOPS } from "../data/npcs.js";
import { MEAL_EFFECTS, RECIPES, RECIPE_GROUPS, dishKey, mealEffectsText } from "../data/recipes.js";
import { VISITORS } from "../data/visitors.js";
import { sellPrice } from "../sim/economy.js";
import {
  bestFirst,
  buyRecipe,
  cook,
  cookBlock,
  cookable,
  hasPots,
  haveCount,
  kitchenOf,
  knowsRecipe,
  kramRecipeOffer,
  needsOven,
  penBuilt,
  planCook,
  recipeOffers,
} from "../sim/kitchen.js";
import { iconRatio } from "./icons.js";
import { button, el, finishRow, picture, strikeFull } from "./sheets.js";

const PIC_PX = 56;
const CHIP_PX = 22;

// „Dowolny plon z grupy” w składnikach przepisu.
const CATEGORY_NAMES = Object.freeze({
  warzywo: "dowolne warzywo",
  owoc: "dowolny owoc",
  kwiat: "dowolny kwiat",
  egzotyczna: "dowolna roślina egzotyczna",
});
// Ikonka znaczka „dowolny plon z grupy” — przykładowy plon tej grupy.
const CATEGORY_PICS = Object.freeze({
  warzywo: "plon:marchew",
  owoc: "plon:truskawka",
  kwiat: "plon:slonecznik",
  egzotyczna: "plon:ananas",
});

/** Nazwa składnika przepisu: „Dynia”, „dowolne warzywo”, „Mąka”. */
export function ingredientName(selector) {
  if (selector.startsWith("kategoria:")) return CATEGORY_NAMES[selector.slice(10)] || selector.slice(10);
  return itemInfo(selector).name;
}

/**
 * Skąd wziąć przepis — do Książki kucharskiej: „Zeszyt Wujka Romana”, „Klementyna (Kozi Sklepik) · 300 Dziupaków”.
 * Dania z Zagrody (Z3), gdy Zagrody jeszcze nie ma (`state` podany) — dopisek „· gdy stoi Zagroda”; leśne przysmaki
 * (L6), gdy Las jest zamknięty — „· gdy otworzy się Las za farmą”; rodzinne przepisy kózek — „Rodzinny przepis
 * Sprężynki — list za 4 kwiatki przyjaźni, gdy stoi Zagroda”; leśne z listów — „List od Wujka Romana po odzyskaniu
 * polany „Grzybowy zagajnik” w Lesie”.
 */
export function recipeSource(entry, state = null) {
  const from = entry.from || {};
  const pen =
    entry.zagroda && state && !penBuilt(state)
      ? " · gdy stoi Zagroda"
      : entry.las && state && !state.las?.open
        ? " · gdy otworzy się Las za farmą"
        : "";
  if (from.start) return "Zeszyt Wujka Romana";
  if (from.shop) {
    const shop = SHOPS[from.shop];
    return `${shop ? `${shop.npc} (${shop.name})` : from.shop} · ${dziupaki(from.price)}${pen}`;
  }
  if (from.visitor) return `Na kramie: ${VISITORS[from.visitor]?.name || from.visitor} · ${dziupaki(from.price)}`;
  if (from.friend)
    return `Rodzinny przepis ${FRIEND_GENITIVE[from.friend] || from.friend} — list za ${from.flowers} ${plural(from.flowers, ["kwiatek", "kwiatki", "kwiatków"])} przyjaźni, gdy stoi Zagroda`;
  if (from.letter)
    return `List od Wujka Romana po odzyskaniu polany „${gladeById(from.glade)?.name || from.glade}” w Lesie`;
  return "";
}

// Gwiazdki jakości dania (1–3) — znaki pisma.
const stars = (quality) => "★".repeat(Math.max(1, Math.min(3, quality || 1)));

/**
 * `ctx`: { sheets (okno — `sheets.show`), state(), items (ikony — render/items.js), toast(text), play(name, options),
 * refresh() (HUD i zapis) }.
 */
export function createKitchenSheets(ctx) {
  const ratio = () => iconRatio();
  const pic = (key, size = PIC_PX) => {
    const holder = picture(ctx.items.canvasFor(key, size * ratio()));
    holder.classList.add("farma-recipe-pic");
    return holder;
  };
  // Otwarty arkusz — po gotowaniu rysuje się od nowa w tym samym miejscu listy.
  let shown = null;

  /** Znaczek składnika: ikonka, nazwa, „2/3” (brakuje — szary). */
  function chip(state, selector, need) {
    const have = haveCount(state, selector);
    const node = el("span", `farma-ingredient${have >= need ? "" : " is-missing"}`);
    node.dataset.ingredient = selector;
    const key = selector.startsWith("kategoria:") ? CATEGORY_PICS[selector.slice(10)] : selector;
    const canvas = key ? ctx.items.canvasFor(key, CHIP_PX * ratio()) : null;
    if (canvas) node.append(picture(canvas));
    node.append(el("span", "", `${ingredientName(selector)} ${Math.min(have, need)}/${need}`));
    return node;
  }

  /** Wynik gotowania: dźwięk, komunikat i podskok karty. */
  function settle(id, result) {
    if (!result.ok) {
      ctx.toast(
        result.reason === "brak-skladnikow"
          ? `Brakuje: ${result.missing.map(ingredientName).join(", ")}.`
          : reasonText(result.reason),
      );
      return;
    }
    ctx.play("zbior", { volume: 0.4, pitch: 0.9 });
    const made = Object.entries(result.made)
      .map(([key, count]) => `${itemInfo(key).name}${count > 1 ? ` × ${count}` : ""}`)
      .join(", ");
    const chest = Object.values(result.where).includes("skrzynia");
    ctx.toast(`Ugotowane: ${made}${chest ? " — plecak pełny, część czeka w skrzyni" : ""}.`);
    ctx.refresh();
    kitchen(true);
    const card = shown?.body?.querySelector(`[data-recipe="${id}"]`);
    card?.classList.add("is-cooked");
  }

  // Karta przepisu: składniki, cena u Henia, działanie na wyprawie, „Gotuj”, „×5” i „Ile się da”.
  function card(state, entry) {
    const plan = planCook(state, entry.id);
    const block = cookBlock(state, entry.id);
    const times = block ? 0 : cookable(state, entry.id);
    const quality = plan.ok ? plan.quality : 1;
    const item = el("li", "farma-recipe");
    item.dataset.recipe = entry.id;
    item.dataset.can = String(times);
    const text = el("div", "farma-recipe-text");
    const name = el("span", "farma-item-name", `${entry.name}${plan.ok ? ` ${stars(quality)}` : ""}`);
    const chips = el("div", "farma-ingredients");
    for (const [selector, need] of Object.entries(entry.items)) chips.append(chip(state, selector, need));
    const effects = mealEffectsText(entry.effects, quality);
    const price = sellPrice(state, dishKey(entry.id, quality), "targ");
    text.append(
      name,
      chips,
      el("span", "farma-price", `Na wyprawę — ${effects}`),
      el("span", "farma-price", `Henio płaci: ${dziupaki(price)}${times ? ` · ugotujesz: ${times}` : ""}`),
    );
    if (block === "brak-piekarnika")
      text.append(el("span", "farma-price farma-recipe-oven", "Potrzebny piekarnik — zamówisz go u Pójdźki Poli."));
    const actions = el("div", "farma-recipe-actions");
    const go = (count) => settle(entry.id, cook(ctx.state(), entry.id, count));
    actions.append(
      button("Gotuj", () => go(1), { primary: true, disabled: times < 1, data: { cook: entry.id } }),
      button("×5", () => go(5), { disabled: times < 2, data: { cook5: entry.id } }),
      button("Ile się da", () => go(Infinity), { disabled: times < 2, data: { cookAll: entry.id } }),
    );
    item.append(pic(dishKey(entry.id, quality)), text, actions);
    return item;
  }

  /** Arkusz „Kuchnia”; `keep` — po gotowaniu: to samo przewinięcie listy co przed chwilą. */
  function kitchen(keep = false) {
    const top = keep && shown?.body?.isConnected ? shown.body.scrollTop : 0;
    const state = ctx.state();
    const known = RECIPES.filter((entry) => knowsRecipe(state, entry.id));
    const content = el("div", "farma-kitchen");
    content.append(
      el(
        "p",
        "farma-note",
        "Składniki Sówka bierze z plecaka, a czego brak — ze skrzyni w domu. Danie trafia do plecaka (gdy pełny — do skrzyni). Jakość dania to średnia jakości plonów.",
      ),
    );
    // Etap 4 (KU3): sprzęt w Kuchni — miedziane garnki z Kuźni.
    if (hasPots(state))
      content.append(
        el("p", "farma-note farma-kitchen-pots", "Miedziane garnki wiszą nad kuchenką — jakość dania w górę."),
      );
    const best = bestFirst(state);
    const tools = el("div", "farma-kitchen-tools");
    const toggle = button(
      best ? "Najlepsze składniki: tak" : "Najlepsze składniki: nie",
      () => {
        ctx.state().prefs.bestFirst = !best;
        ctx.toast(
          best
            ? "Sówka weźmie najpierw zwykłe plony — złote zostaną na zamówienia."
            : "Sówka weźmie najpierw najlepsze plony — dania wyjdą lepsze.",
        );
        ctx.refresh();
        kitchen(true);
      },
      { data: { bestFirst: best ? "1" : "0" } },
    );
    toggle.setAttribute("aria-pressed", String(best));
    tools.append(
      toggle,
      button("Książka kucharska", () => cookbook(), { data: { cookbook: "" } }),
    );
    content.append(tools);
    const list = el("ul", "farma-items farma-recipes");
    if (!known.length)
      list.append(
        el(
          "li",
          "farma-empty",
          kitchenOf(state).notebook
            ? "Nie znasz jeszcze żadnego przepisu."
            : "Wujek Roman przyśle Zeszyt z przepisami — list przyjdzie rano.",
        ),
      );
    for (const [group, title] of Object.entries(RECIPE_GROUPS)) {
      const entries = known.filter((entry) => entry.group === group);
      if (!entries.length) continue;
      const heading = el("li", "farma-shop-group", title);
      heading.dataset.recipeGroup = group;
      list.append(heading, ...entries.map((entry) => card(state, entry)));
    }
    content.append(list);
    shown = ctx.sheets.show({
      title: "Kuchnia",
      content,
      className: "is-kitchen",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
    if (top && shown?.body) shown.body.scrollTop = top;
    return shown;
  }

  /** „Książka kucharska”: wszystkie przepisy w grupach — znane i nieznane (z podpowiedzią, skąd je wziąć). */
  function cookbook() {
    const state = ctx.state();
    const content = el("div", "farma-kitchen farma-cookbook");
    const knownCount = RECIPES.filter((entry) => knowsRecipe(state, entry.id)).length;
    content.append(
      el(
        "p",
        "farma-note",
        `Znasz ${knownCount} ${plural(knownCount, ["przepis", "przepisy", "przepisów"])} z ${RECIPES.length}. Przepisy sprzedają mieszkańcy Sowiogrodu i goście na kramach, a kózki przysyłają rodzinne przepisy.`,
      ),
    );
    const list = el("ul", "farma-items");
    for (const [group, title] of Object.entries(RECIPE_GROUPS)) {
      const heading = el("li", "farma-shop-group", title);
      heading.dataset.recipeGroup = group;
      list.append(heading);
      for (const entry of RECIPES.filter((recipe) => recipe.group === group)) {
        const known = knowsRecipe(state, entry.id);
        const item = el("li", `farma-item${known ? "" : " is-locked"}`);
        item.dataset.book = entry.id;
        item.dataset.known = known ? "1" : "0";
        const text = el("div", "farma-item-text");
        const parts = Object.entries(entry.items).map(([selector, need]) => `${need} × ${ingredientName(selector)}`);
        text.append(
          el("span", "farma-item-name", entry.name),
          el("span", "farma-price", `${parts.join(", ")}${entry.oven ? " · piekarnik" : ""}`),
          el(
            "span",
            "farma-price",
            known
              ? `Znasz · ${entry.effects.map((effect) => MEAL_EFFECTS[effect].name).join(", ")}${needsOven(state, entry) ? " · potrzebny piekarnik" : ""}`
              : recipeSource(entry, state),
          ),
        );
        item.append(picture(ctx.items.canvasFor(dishKey(entry.id), 40 * ratio())), text);
        list.append(item);
      }
    }
    content.append(list);
    shown = null;
    return ctx.sheets.show({
      title: "Książka kucharska",
      content,
      className: "is-kitchen",
      actions: [{ label: "Wróć do kuchni", primary: true, onClick: () => kitchen() }],
    });
  }

  /**
   * Lista „Przepisy” pod towarem sklepu (`place` — id sklepu z data/npcs.js) albo kramu gościa (`"kram"`), gdy w domu
   * jest Kuchnia: ikona dania, nazwa, składniki, bonus na wyprawę, cena (ze zniżką przyjaciela — przekreślona pełna)
   * i „Kup” (kupiony — „Znasz”). `reopen()` — narysuj sklep od nowa po zakupie. → węzeł albo null (nic do pokazania).
   */
  function recipeShop(place, { reopen = () => {} } = {}) {
    const state = ctx.state();
    const offers = place === "kram" ? [kramRecipeOffer(state)].filter(Boolean) : recipeOffers(state, place);
    if (!offers.length) return null;
    const list = el("ul", "farma-items farma-recipe-shop");
    list.dataset.recipeShop = place;
    const heading = el("li", "farma-shop-group", "Przepisy do kuchni");
    heading.dataset.recipeGroup = "sklep";
    list.append(heading);
    for (const offer of offers) {
      const entry = RECIPES.find((item) => item.id === offer.id);
      const item = el("li", "farma-item");
      item.dataset.recipeOffer = offer.id;
      const parts = Object.entries(entry.items).map(([selector, need]) => `${need} × ${ingredientName(selector)}`);
      const price = el("span", "farma-price", offer.known ? "Znasz ten przepis" : dziupaki(offer.price));
      if (!offer.known) strikeFull(price, offer.full);
      item.append(
        picture(ctx.items.canvasFor(dishKey(entry.id), 40 * ratio())),
        el("span", "farma-item-name", `Przepis: ${entry.name}`),
        el("span", "farma-price", `${parts.join(", ")}${entry.oven ? " · piekarnik" : ""}`),
        el(
          "span",
          "farma-price",
          `Na wyprawę: ${entry.effects.map((effect) => MEAL_EFFECTS[effect].name).join(", ")} · Henio płaci ${dziupaki(entry.price)}`,
        ),
        price,
        button(
          offer.known ? "Znasz" : "Kup",
          () => {
            const result = buyRecipe(ctx.state(), place, offer.id);
            if (result.ok) {
              ctx.toast(`Nowy przepis: ${entry.name}! Ugotujesz go przy kuchence w domu.`);
              ctx.play("zakup");
            } else ctx.toast(reasonText(result.reason));
            ctx.refresh();
            reopen();
          },
          { disabled: offer.known, data: { buyRecipe: offer.id } },
        ),
      );
      list.append(finishRow(item));
    }
    return list;
  }

  return { kitchen, cookbook, recipeShop };
}
