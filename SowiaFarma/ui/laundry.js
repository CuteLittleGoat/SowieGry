// Sowia Farma — arkusze Pralni pod Bąbelkiem (etap 4, PR3 — Analiza 10, rozdz. 5.2 i 7.2). Stuknięcie lady, balii,
// deski do prasowania albo sznurka otwiera arkusz „Pralnia”: kosze w kolejności na ladzie (portret klienta, rzeczy
// z kolorem prania, życzenia, termin, gwiazdki, gdzie jest kosz) i przy każdym jeden duży przycisk „Dalej” z następnym
// krokiem: „Sortuj” → „Do balii” (albo „Do pralki”) → „Na sznurek” → „Prasuj” → „Wydaj”. W PR3 sortowanie
// i prasowanie to jedno stuknięcie (bez błędów); minigry — PR4. Pranie i suszenie trwają sekundy gry (licznik
// w przycisku). Wydanie: Dziupaki, płatki przyjaźni, czasem serduszko Rangi.
import { dziupaki, plural } from "../config.js";
import { CLOTHES, CLIENTS, WASH_COLORS } from "../data/laundry.js";
import { FRIENDS, FRIEND_GENITIVE } from "../data/friends.js";
import { itemInfo } from "../data/items.js";
import { portraitCanvas } from "../render/portraits.js";
import { CLOTHES_LOOK } from "../render/art/laundry.js";
import {
  basketPlace,
  basketStars,
  deliverBasket,
  dryerSpots,
  hangBasket,
  hasScent,
  ironBasket,
  laundryOf,
  lineSeconds,
  mendBasket,
  nextStep,
  sortBasket,
  washBasket,
  washerOf,
  wishesOf,
} from "../sim/laundry.js";
import { iconElement, iconRatio } from "./icons.js";
import { button, el, picture } from "./sheets.js";

const PORTRAIT_PX = 52;
const CLOTHES_PX = 22;

/** Termin kosza dnia `day`: „na dziś”, „na jutro”, „za 2 dni”, „po terminie”. */
export function dueText(basket, day) {
  const left = basket.due - day;
  if (left < 0) return "po terminie";
  if (left === 0) return "na dziś";
  if (left === 1) return "na jutro";
  return `za ${left} ${plural(left, ["dzień", "dni", "dni"])}`;
}

/** Imię klienta w dopełniaczu („Henia”) — nieznany klient: „klienta”. */
export const clientGenitive = (id) => FRIEND_GENITIVE[id] || "klienta";

/** Nazwa rzeczy w koszu klienta (np. „Czapka marynarska” u Henia, inaczej nazwa z katalogu). */
export const clothesName = (who, id) => CLIENTS[who]?.names?.[id] || CLOTHES[id]?.name || id;

/** Życzenia kosza jako teksty: „prasowanie”, „zapach: Lawenda”, „cerowanie”. */
export function wishTexts(basket) {
  return wishesOf(basket).map((wish) =>
    wish === "iron"
      ? "prasowanie"
      : wish === "scent"
        ? `zapach: ${itemInfo(`plon:${basket.wants.scent}`).name}`
        : "cerowanie",
  );
}

/** Napis przycisku „Dalej” dla kroku `step` (balia — „Do balii”, pralka — „Do pralki”). */
export function stepLabel(state, step) {
  if (step === "sort") return "Sortuj";
  if (step === "wash") return (state.levels?.pralka || 0) > 0 ? "Do pralki" : "Do balii";
  if (step === "hang") return dryerSpots(state) ? "Do suszarki" : "Na sznurek";
  if (step === "iron") return "Prasuj";
  if (step === "mend") return "Ceruj";
  if (step === "deliver") return "Wydaj";
  return "Czekaj";
}

/** Gdzie jest kosz i co się z nim dzieje (jedna linijka). */
export function stageText(state, basket) {
  const place = basketPlace(state, basket.id);
  const slot = place ? state.pralnia.machines[place.machine][place.index] : null;
  const secs = (value) => `${Math.max(1, Math.ceil(value))} s`;
  if (basket.stage === "lada")
    return basket.sorted === null ? "Na ladzie — do posortowania." : "Posortowany — czeka na pranie.";
  if (basket.stage === "pranie")
    return `${(state.levels?.pralka || 0) > 0 ? "W pralce" : "W balii"} — jeszcze ${secs(slot?.left || 0)}.`;
  if (basket.stage === "mokre") return "Uprane, mokre — powieś na sznurku.";
  if (basket.stage === "suszenie") {
    if (place?.machine === "suszarka") return `W suszarce — jeszcze ${secs(slot?.left || 0)}.`;
    return slot?.left === null
      ? "Na sznurku — pada, wyschnie w nocy."
      : `Schnie na sznurku — jeszcze ${secs(slot?.left || 0)}.`;
  }
  if (basket.stage === "suche") return "Suche — zostało życzenie klienta.";
  return "Gotowe do wydania!";
}

/**
 * `ctx`: { sheets, state(), items (ikony), atlas (portrety gości), toast(text), play(name, options), refresh(),
 * onDone(step, basket, result) — cząsteczki i radość Sówki po kroku }.
 */
export function createLaundrySheets(ctx) {
  let shown = null;

  const portrait = (id) => {
    const holder = el("span", "farma-portrait farma-basket-portrait");
    holder.append(
      iconElement(
        portraitCanvas(id, PORTRAIT_PX * iconRatio(), { atlas: ctx.atlas }),
        PORTRAIT_PX,
        "farma-portrait-img",
      ),
    );
    return holder;
  };

  /** Znaczek rzeczy: ikonka, nazwa i kolor prania. */
  function clothesChip(who, id) {
    const node = el("span", "farma-ingredient farma-clothes");
    node.dataset.clothes = id;
    node.dataset.wash = CLOTHES[id]?.wash || "";
    const canvas = CLOTHES_LOOK[id] ? ctx.items.clothesCanvas(id, CLOTHES_PX * iconRatio()) : null;
    if (canvas) node.append(picture(canvas));
    node.append(el("span", "", `${clothesName(who, id)} · ${WASH_COLORS[CLOTHES[id]?.wash]?.name || "?"}`));
    return node;
  }

  /** Wykonanie kroku `step` kosza `id` (przycisk „Dalej”). */
  function act(id, step) {
    const state = ctx.state();
    const basket = laundryOf(state).baskets.find((entry) => entry.id === id);
    if (!basket) return null;
    const who = clientGenitive(basket.who);
    let result;
    if (step === "sort") {
      result = sortBasket(state, id, 0);
      if (result.ok) ctx.toast(`Posortowane: białe, kolorowe i delikatne osobno. Kosz ${who} czeka na pranie.`);
    } else if (step === "wash") {
      const wantsScent = Boolean(basket.wants.scent) && !basket.done.scent;
      const scentName = wantsScent ? itemInfo(`plon:${basket.wants.scent}`).name : "";
      const hadScent = wantsScent && hasScent(state, basket);
      result = washBasket(state, id);
      if (result.ok)
        ctx.toast(
          `${washerOf(state).name}: pranie ${who} — ${result.seconds} s.` +
            (result.scent
              ? ` Do wody poszedł kwiat: ${scentName} — będzie pachnieć!`
              : wantsScent && !hadScent
                ? ` Nie masz kwiatu „${scentName}” na zapach — pranie bez zapachu.`
                : ""),
        );
      else if (result.reason === "pralki-zajete")
        ctx.toast(
          (state.levels?.pralka || 0) > 0
            ? "Pralka jest zajęta — poczekaj, aż skończy."
            : "Balia jest zajęta — poczekaj, aż skończy.",
        );
    } else if (step === "hang") {
      const where = dryerSpots(state) && !state.pralnia.machines.suszarka.every(Boolean) ? "suszarka" : "sznurek";
      result = hangBasket(state, id, where);
      if (result.ok)
        ctx.toast(
          where === "suszarka"
            ? `Suszarka: pranie ${who} — ${result.seconds} s.`
            : lineSeconds(state.weather?.today) === null
              ? `Pranie ${who} wisi na sznurku — ale pada, więc wyschnie dopiero w nocy.`
              : `Pranie ${who} schnie na sznurku — ${result.seconds} s.`,
        );
      else if (result.reason === "sznurek-pelny")
        ctx.toast("Na sznurku nie ma już miejsca — poczekaj, aż coś wyschnie.");
    } else if (step === "iron") {
      result = ironBasket(state, id);
      if (result.ok) ctx.toast(`Wyprasowane — pranie ${who} gładkie jak kartka.`);
    } else if (step === "mend") {
      result = mendBasket(state, id);
      if (result.ok) ctx.toast(`Zacerowane — ${itemInfo(result.used).name} się przydał.`);
      else if (result.reason === "brak-nici")
        ctx.toast("Do cerowania potrzebna szpulka nici (Przytulne Gniazdko) albo kłębek wełny (Zagroda).");
    } else if (step === "deliver") {
      result = deliverBasket(state, id);
      if (result.ok) {
        const parts = [`+${dziupaki(result.pay)}`, "★".repeat(result.stars)];
        if (result.tip) parts.push("napiwek!");
        if (!result.onTime) parts.push("po terminie");
        if (result.heart) parts.push("+1 serduszko Rangi");
        ctx.toast(`${FRIENDS[basket.who]?.name || "Klient"}: „Dziękuję, Sówko!” — ${parts.join(" · ")}`);
        if (result.rankUp) ctx.toast(`Ranga Miasteczka ${result.rankUp}!`);
      }
    } else return null;
    if (result?.ok) ctx.onDone?.(step, basket, result);
    ctx.refresh();
    return result;
  }

  function card(state, basket, index) {
    const step = nextStep(state, basket);
    const item = el("li", "farma-recipe farma-basket");
    item.dataset.basket = basket.id;
    item.dataset.stage = basket.stage;
    item.dataset.step = step;
    item.dataset.spot = String(index);
    const text = el("div", "farma-recipe-text");
    const late = state.day > basket.due;
    const wishes = wishTexts(basket);
    text.append(
      // Gwiazdki — dopiero po sortowaniu (wtedy wiadomo, czy bez błędu).
      el(
        "span",
        "farma-item-name",
        `Kosz ${clientGenitive(basket.who)}${basket.sorted === null ? "" : ` ${"★".repeat(basketStars(basket))}`}`,
      ),
      el(
        "span",
        `farma-price farma-basket-due${late ? " is-late" : ""}`,
        `${basket.items.length} ${plural(basket.items.length, ["rzecz", "rzeczy", "rzeczy"])} · ${dueText(basket, state.day)}`,
      ),
    );
    const chips = el("div", "farma-ingredients");
    const counts = {};
    for (const id of basket.items) counts[id] = (counts[id] || 0) + 1;
    for (const [id, many] of Object.entries(counts)) {
      const chip = clothesChip(basket.who, id);
      if (many > 1) chip.lastChild.textContent += ` × ${many}`;
      chips.append(chip);
    }
    text.append(chips);
    if (wishes.length) {
      const done = wishesOf(basket).map((wish) => basket.done[wish]);
      text.append(
        el(
          "span",
          "farma-price farma-basket-wishes",
          `Życzenia: ${wishes.map((wish, at) => `${wish}${done[at] ? " ✓" : ""}`).join(", ")}`,
        ),
      );
    }
    text.append(el("span", "farma-price farma-basket-stage", stageText(state, basket)));
    const actions = el("div", "farma-recipe-actions");
    actions.append(
      button(`Dalej: ${stepLabel(state, step)}`, () => act(basket.id, step) && open(true), {
        primary: true,
        disabled: step === "wait",
        data: { next: basket.id },
      }),
    );
    item.append(portrait(basket.who), text, actions);
    return item;
  }

  /** Arkusz „Pralnia pod Bąbelkiem”: kosze na ladzie; `keep` — to samo przewinięcie listy co przed chwilą. */
  function open(keep = false) {
    const top = keep && shown?.body?.isConnected ? shown.body.scrollTop : 0;
    const state = ctx.state();
    const laundry = laundryOf(state);
    const content = el("div", "farma-kitchen farma-laundry");
    const spots = laundry.baskets.length;
    content.append(
      el(
        "p",
        "farma-note",
        "„Dalej” przy koszu: sortowanie, pranie, sznurek, prasowanie (gdy klient prosi) i wydanie. Kwiat na zapach " +
          "Sówka bierze z plecaka albo skrzyni. Co się pierze albo schnie, rano będzie suche.",
      ),
    );
    const list = el("ul", "farma-items farma-recipes farma-baskets");
    if (!spots)
      list.append(el("li", "farma-empty", "Lada jest pusta — mieszkańcy przyniosą kosze z praniem jutro rano."));
    laundry.baskets.forEach((basket, index) => list.append(card(state, basket, index)));
    content.append(list);
    shown = ctx.sheets.show({
      title: "Pralnia pod Bąbelkiem",
      content,
      className: "is-kitchen is-laundry",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
    if (top && shown?.body) shown.body.scrollTop = top;
    return shown;
  }

  /**
   * Otwarty arkusz pralni a upływ czasu: kosz zmienił etap (uprany, wysuszony) — arkusz od nowa (to samo przewinięcie);
   * inaczej tylko liczniki sekund w linijkach „gdzie jest kosz” (przyciski zostają pod palcem).
   */
  function update(changed = false) {
    if (!shown?.body?.isConnected || !ctx.sheets.isOpen()) return;
    if (changed) {
      open(true);
      return;
    }
    const state = ctx.state();
    for (const node of shown.body.querySelectorAll("[data-basket]")) {
      const basket = laundryOf(state).baskets.find((entry) => entry.id === node.dataset.basket);
      const line = node.querySelector(".farma-basket-stage");
      if (basket && line) line.textContent = stageText(state, basket);
    }
  }

  return { open, act, update };
}
