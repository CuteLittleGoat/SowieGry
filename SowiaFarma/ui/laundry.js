// Sowia Farma — arkusze Pralni pod Bąbelkiem (etap 4, PR3 — Analiza 10, rozdz. 5.2 i 7.2). Stuknięcie lady, balii,
// deski do prasowania albo sznurka otwiera arkusz „Pralnia”: kosze w kolejności na ladzie (portret klienta, rzeczy
// z kolorem prania, życzenia, termin, gwiazdki, gdzie jest kosz) i przy każdym jeden duży przycisk „Dalej” z następnym
// krokiem: „Sortuj” → „Do balii” (albo „Do pralki”) → „Na sznurek” → „Prasuj” → „Wydaj” (od 2026-12-15 w deszcz
// i śnieg także „Do suszarki” dla mokrego prania na sznurku). Od PR4 „Sortuj” i „Prasuj”
// otwierają minigry (ui/laundry-games.js; z maglem prasowanie to jedno stuknięcie), życzenia mają rysowane ikonki,
// a porwana przez wiatr skarpetka wstrzymuje wydanie, aż Sówka ją złapie. Pranie i suszenie trwają sekundy gry
// (licznik w linijce kosza). Wydanie: Dziupaki, płatki przyjaźni, czasem serduszko Rangi. Od PR6 na górze arkusza
// sowy-roboty z przyciskiem „Nakręć” / „Napraw”.
import { dziupaki, plural } from "../config.js";
import { CLOTHES, ROBOTS, ROBOT_IDS, WASH_COLORS } from "../data/laundry.js";
import { FRIENDS } from "../data/friends.js";
import { itemInfo } from "../data/items.js";
import { portraitCanvas } from "../render/portraits.js";
import { CLOTHES_LOOK } from "../render/art/laundry.js";
import {
  basketById,
  basketPlace,
  basketStars,
  deliverBasket,
  dryerFree,
  dryerSpots,
  hangBasket,
  hasRobot,
  hasScent,
  ironBasket,
  ironSwipes,
  laundryOf,
  laundryOpen,
  lineDries,
  lineSeconds,
  mendBasket,
  nextStep,
  robotState,
  sockOf,
  tapRobot,
  washBasket,
  washerOf,
  wishesOf,
} from "../sim/laundry.js";
import { iconElement, iconRatio } from "./icons.js";
import { clientGenitive, clothesName, createLaundryGames } from "./laundry-games.js";
import { button, el, picture, svgSpan } from "./sheets.js";
import { fallText } from "./texts.js";
import { wishIcon } from "./svg-icons.js";

export { clientGenitive, clothesName };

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

// ---------- Wydanie kosza (PR7: Wielkie pranie, wózek Bartka) ----------

/** Tytuł kosza: „Kosz Henia”, a Wielkie pranie (PR7) — „Wielkie pranie Flory”. */
export const basketTitle = (basket) => `${basket.big ? "Wielkie pranie" : "Kosz"} ${clientGenitive(basket.who)}`;

/**
 * Dymek po wydaniu kosza (`deliverBasket`): „{Klient}: „Dziękuję, Sówko!” — +Dziupaki · ★★★ · …”; `wagon` — kosz
 * zawiózł Bartek (wózek, PR7): „Bartek zawiózł kosz {kogo} — {klient}: „Dziękuję!” …”.
 */
export function deliverText(basket, result, { wagon = false } = {}) {
  const parts = [`+${dziupaki(result.pay)}`, "★".repeat(result.stars)];
  if (basket.big) parts.push("Wielkie pranie × 2");
  if (result.tip) parts.push("napiwek!");
  if (!result.onTime) parts.push("po terminie");
  if (result.heart) parts.push("+1 serduszko Rangi");
  const name = FRIENDS[basket.who]?.name || "Klient";
  return wagon
    ? `Bartek zawiózł ${basket.big ? "Wielkie pranie" : "kosz"} ${clientGenitive(basket.who)} — ${name}: „Dziękuję, Sówko!” — ${parts.join(" · ")}`
    : `${name}: „Dziękuję, Sówko!” — ${parts.join(" · ")}`;
}

// ---------- Sowy-roboty (PR6) ----------

// Nazwa sowy-robota (nieznany — „Robot”).
const robotName = (id) => ROBOTS[id]?.name || "Robot";

/** Linijka stanu robota w arkuszu: śpi, pracuje albo zacięty. */
export function robotStatusText(state, id) {
  const robot = ROBOTS[id];
  const now = robotState(state, id);
  if (now === "spi") return `Śpi z kluczykiem — nakręć ${robot.she ? "ją" : "go"}, a do wieczora ${robot.task}.`;
  if (now === "zaciety") return `${robot.she ? "Zacięła" : "Zaciął"} się — iskierka nad głową! Stuknij, żeby naprawić.`;
  return `Tik-tak — do wieczora ${robot.task}.`;
}

/** Dymek po pracy robota albo jego zacięciu (wydarzenie z `robotsWork`); nieznane — null. */
export function robotEventText(state, event) {
  const robot = ROBOTS[event.robot];
  if (!robot) return null;
  if (event.type === "jam")
    return `${robot.name} ${robot.she ? "się zacięła" : "się zaciął"}! Stuknij ${robot.she ? "ją" : "go"} w pralni — iskierka nad głową.`;
  const who = clientGenitive(basketById(state, event.id)?.who);
  if (event.action === "suszarka") return `${robot.name} przeniósł pranie ${who} do suszarki.`;
  if (event.action === "zdjal")
    return `Pada — ${robot.name} zdjął mokre pranie ${who} ze sznurka i włożył do suszarki.`;
  if (event.action === "sznurek") return `${robot.name} powiesił pranie ${who} na sznurku.`;
  if (event.action === "iron") return `${robot.name} wyprasowała pranie ${who} — gładkie jak kartka.`;
  if (event.action === "sort") return `${robot.name} posortowała kosz ${who} — bez błędu.`;
  if (event.action === "wash") return `${robot.name} włożyła pranie ${who} do pralki.`;
  return null;
}

/** Dymek po stuknięciu robota (`tapRobot`): nakręcony, naprawiony albo już pracuje. */
export function robotTapText(state, id, result) {
  const robot = ROBOTS[id];
  if (!robot) return "";
  if (result.ok && result.action === "wind")
    return `${robot.name} ${robot.she ? "nakręcona" : "nakręcony"}! Tik-tak — do wieczora ${robot.task}.`;
  if (result.ok) return `Brzdęk! ${robot.name} znów działa.`;
  if (result.reason === "juz-pracuje") return `${robot.name} pracuje do wieczora — ${robot.task}.`;
  return `${robot.name} czeka w Warsztacie Pójdźki.`;
}

/** Napis przycisku „Dalej” dla kroku `step` (balia — „Do balii”, pralka — „Do pralki”). */
export function stepLabel(state, step) {
  if (step === "sort") return "Sortuj";
  if (step === "wash") return (state.levels?.pralka || 0) > 0 ? "Do pralki" : "Do balii";
  if (step === "hang") return dryerFree(state) ? "Do suszarki" : "Na sznurek";
  if (step === "move") return "Do suszarki";
  if (step === "iron") return "Prasuj";
  if (step === "mend") return "Ceruj";
  if (step === "deliver") return "Wydaj";
  if (step === "sock") return "Złap skarpetkę";
  return "Czekaj";
}

/** Gdzie jest kosz i co się z nim dzieje (jedna linijka). */
export function stageText(state, basket) {
  const place = basketPlace(state, basket.id);
  const slot = place ? state.pralnia.machines[place.machine][place.index] : null;
  const secs = (value) => `${Math.max(1, Math.ceil(value))} s`;
  // PR4: skarpetka z tego kosza leży na podwórku.
  const sock = sockOf(state)?.basket === basket.id ? " Wiatr porwał skarpetkę — złap ją na podwórku!" : "";
  if (basket.stage === "lada")
    return basket.sorted === null ? "Na ladzie — do posortowania." : "Posortowany — czeka na pranie.";
  if (basket.stage === "pranie")
    return `${(state.levels?.pralka || 0) > 0 ? "W pralce" : "W balii"} — jeszcze ${secs(slot?.left || 0)}.`;
  if (basket.stage === "mokre") return "Uprane, mokre — powieś na sznurku.";
  if (basket.stage === "suszenie") {
    if (place?.machine === "suszarka") return `W suszarce — jeszcze ${secs(slot?.left || 0)}.`;
    // 2026-12-15: w deszcz, burzę i śnieg pranie na sznurku nie schnie — ani w dzień, ani w nocy.
    if (!lineDries(state))
      return `Na sznurku — ${fallText(state.weather?.today)}, pranie nie schnie. ${dryerSpots(state) ? "Przełóż je do suszarki albo poczekaj, aż przestanie." : "Poczeka, aż przestanie padać."}`;
    return `Schnie na sznurku — jeszcze ${secs(slot?.left ?? lineSeconds(state.weather?.today))}.${sock}`;
  }
  if (basket.stage === "suche") return `Suche — zostało życzenie klienta.${sock}`;
  return sock ? "Suche — brakuje tylko skarpetki: wiatr porwał ją na podwórko, stuknij ją!" : "Gotowe do wydania!";
}

/**
 * `ctx`: { sheets, state(), items (ikony), atlas (portrety gości), toast(text), play(name, options), refresh(),
 * reducedMotion(), onDone(step, basket, result) — cząsteczki i radość Sówki po kroku }.
 */
export function createLaundrySheets(ctx) {
  let shown = null;
  // Przewinięcie listy koszy przed minigrą — po niej lista wraca w to samo miejsce.
  let lastTop = 0;
  const games = createLaundryGames({
    sheets: ctx.sheets,
    state: ctx.state,
    items: ctx.items,
    toast: ctx.toast,
    play: ctx.play,
    reducedMotion: () => Boolean(ctx.reducedMotion?.()),
    done: (step, basket, result) => {
      if (result?.ok) ctx.onDone?.(step, basket, result);
      ctx.refresh();
      open(true);
    },
    back: () => open(true),
  });
  /** Minigra zamiast listy koszy (zapamiętuje przewinięcie listy). → { game: true } albo null. */
  const game = (start) => {
    lastTop = shown?.body?.isConnected ? shown.body.scrollTop : lastTop;
    return start() ? { game: true } : null;
  };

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
    if (step === "sort") return game(() => games.sort(id));
    if (step === "wash") {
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
      const where = dryerFree(state) ? "suszarka" : "sznurek";
      result = hangBasket(state, id, where);
      if (result.ok)
        ctx.toast(
          where === "suszarka"
            ? `Suszarka: pranie ${who} — ${result.seconds} s.`
            : lineSeconds(state.weather?.today) === null
              ? `Pranie ${who} wisi na sznurku — ale ${fallText(state.weather?.today)}, więc nie schnie. Wyschnie, gdy przestanie padać.`
              : `Pranie ${who} schnie na sznurku — ${result.seconds} s.`,
        );
      else if (result.reason === "sznurek-pelny")
        ctx.toast("Na sznurku nie ma już miejsca — poczekaj, aż coś wyschnie.");
    } else if (step === "move") {
      // 2026-12-15: mokre pranie ze sznurka w deszcz do wolnej suszarki.
      result = hangBasket(state, id, "suszarka");
      if (result.ok) ctx.toast(`Ze sznurka do suszarki: pranie ${who} — ${result.seconds} s.`);
      else if (result.reason === "suszarka-zajeta") ctx.toast("Suszarka jest zajęta — poczekaj, aż skończy.");
    } else if (step === "iron") {
      // Żelazko z duszą i parowe — minigra; magiel — od razu.
      if (ironSwipes(state) > 0) return game(() => games.iron(id));
      result = ironBasket(state, id);
      if (result.ok) ctx.toast(`Magiel: wyprasowane w mig — pranie ${who} gładkie jak kartka.`);
    } else if (step === "mend") {
      result = mendBasket(state, id);
      if (result.ok) ctx.toast(`Zacerowane — ${itemInfo(result.used).name} się przydał.`);
      else if (result.reason === "brak-nici")
        ctx.toast("Do cerowania potrzebna szpulka nici (Przytulne Gniazdko) albo kłębek wełny (Zagroda).");
    } else if (step === "deliver") {
      result = deliverBasket(state, id);
      if (result.ok) {
        ctx.toast(deliverText(basket, result));
        if (result.rankUp) ctx.toast(`Ranga Miasteczka ${result.rankUp}!`);
      }
    } else return null;
    if (result?.ok) ctx.onDone?.(step, basket, result);
    ctx.refresh();
    return result;
  }

  // Karta kosza klienta: kto, co w środku, następny krok i termin.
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
        `${basketTitle(basket)}${basket.sorted === null ? "" : ` ${"★".repeat(basketStars(basket))}`}`,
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
      // PR4: życzenia z rysowanymi ikonkami (żelazko, kwiatek, igła z nitką); spełnione — z „✓”.
      const line = el("span", "farma-price farma-basket-wishes", "Życzenia: ");
      wishesOf(basket).forEach((wish, at) => {
        const chip = el("span", `farma-wish${basket.done[wish] ? " is-done" : ""}`);
        chip.dataset.wish = wish;
        chip.append(svgSpan(wishIcon(wish)), el("span", "", `${wishes[at]}${basket.done[wish] ? " ✓" : ""}`));
        line.append(chip);
      });
      text.append(line);
    }
    text.append(el("span", "farma-price farma-basket-stage", stageText(state, basket)));
    const actions = el("div", "farma-recipe-actions");
    actions.append(
      button(
        `Dalej: ${stepLabel(state, step)}`,
        () => {
          const result = act(basket.id, step);
          if (result && !result.game) open(true);
        },
        {
          primary: true,
          disabled: step === "wait" || step === "sock",
          data: { next: basket.id },
        },
      ),
    );
    item.append(portrait(basket.who), text, actions);
    return item;
  }

  /** Arkusz „Pralnia pod Bąbelkiem”: kosze na ladzie; `keep` — to samo przewinięcie listy co przed chwilą. */
  function open(keep = false) {
    const top = keep ? (shown?.body?.isConnected ? shown.body.scrollTop : lastTop) : 0;
    const state = ctx.state();
    const laundry = laundryOf(state);
    const content = el("div", "farma-kitchen farma-laundry");
    const spots = laundry.baskets.length;
    content.append(
      el(
        "p",
        "farma-note",
        "„Dalej” przy koszu: sortowanie, pranie, sznurek, prasowanie (gdy klient prosi) i wydanie. Kwiat na zapach " +
          "Sówka bierze z plecaka albo skrzyni. Co się pierze albo schnie, rano będzie suche — tylko pranie na sznurku " +
          "w deszcz i śnieg czeka na pogodę (albo na suszarkę).",
      ),
    );
    // PR6: sowy-roboty — stan i przycisk „Nakręć” / „Napraw” (jak stuknięcie robota w pralni).
    const owned = ROBOT_IDS.filter((id) => hasRobot(state, id));
    if (owned.length) {
      const robots = el("ul", "farma-items farma-robots");
      for (const id of owned) {
        const now = robotState(state, id);
        const row = el("li", "farma-item farma-robot");
        row.dataset.robot = id;
        row.dataset.robotState = now;
        const text = el("div", "farma-recipe-text");
        text.append(el("span", "farma-item-name", robotName(id)), el("span", "farma-note", robotStatusText(state, id)));
        row.append(
          picture(ctx.items.canvasFor(`sprzet:${id}`, iconRatio() * 40)),
          text,
          button(now === "spi" ? "Nakręć" : now === "zaciety" ? "Napraw" : "Pracuje", () => robot(id), {
            disabled: now === "pracuje",
            data: { robotTap: id },
          }),
        );
        robots.append(row);
      }
      content.append(robots);
    }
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

  /**
   * Stuknięcie sowy-robota (w pralni albo przyciskiem w arkuszu): nakręcenie albo naprawa, dymek, „tykanie” (nakręcenie,
   * PR7) albo „klik” (naprawa), dymki pracy,
   * którą robot od razu zrobił; arkusz pralni (gdy otwarty) od nowa. → wynik `tapRobot`.
   */
  function robot(id) {
    const state = ctx.state();
    const result = tapRobot(state, id);
    ctx.toast(robotTapText(state, id, result));
    if (result.ok) {
      // PR7: nakręcony robot tyka, naprawiony — klik.
      if (result.action === "wind") ctx.play("tykanie", { volume: 0.5 });
      else ctx.play("klik", { volume: 0.45, pitch: 1.4 });
      for (const event of result.events) {
        const text = robotEventText(state, event);
        if (text) ctx.toast(text);
      }
      ctx.onRobot?.(id, result);
    }
    ctx.refresh();
    update(true);
    return result;
  }

  /**
   * Wózek Bartka (PR7): lista gotowych koszy z pralni (do wydania — bez porwanej skarpetki) z przyciskiem „Bartek
   * zawiezie!” (`data-wagon-basket`); wydanie jak przy ladzie (`deliverBasket`), dymek `deliverText(…, { wagon })`,
   * `ctx.onDone("deliver")`, potem `again()` — tablica od nowa. → element albo null (pralnia zamknięta).
   */
  function wagonList(again) {
    const state = ctx.state();
    if (!laundryOpen(state)) return null;
    const ready = laundryOf(state).baskets.filter((basket) => nextStep(state, basket) === "deliver");
    const box = el("div", "farma-wagon-laundry");
    box.append(el("p", "farma-note", "Gotowe kosze z Pralni pod Bąbelkiem — Bartek zawiezie je klientom."));
    const list = el("ul", "farma-items");
    if (!ready.length)
      list.append(
        el("li", "farma-empty", "W pralni nie ma gotowych koszy — Bartek zawiezie je, gdy pranie będzie gotowe."),
      );
    for (const basket of ready) {
      const row = el("li", "farma-item");
      row.dataset.wagonRow = basket.id;
      const text = el("div", "farma-recipe-text");
      text.append(
        el("span", "farma-item-name", `${basketTitle(basket)} ${"★".repeat(basketStars(basket))}`),
        el(
          "span",
          "farma-price",
          `${basket.items.length} ${plural(basket.items.length, ["rzecz", "rzeczy", "rzeczy"])} · ${dueText(basket, state.day)}`,
        ),
      );
      row.append(
        portrait(basket.who),
        text,
        button(
          "Bartek zawiezie!",
          () => {
            const result = deliverBasket(ctx.state(), basket.id);
            if (result.ok) {
              ctx.toast(deliverText(basket, result, { wagon: true }));
              if (result.rankUp) ctx.toast(`Ranga Miasteczka ${result.rankUp}!`);
              ctx.onDone?.("deliver", basket, result);
            }
            ctx.refresh();
            again();
          },
          { primary: true, data: { wagonBasket: basket.id } },
        ),
      );
      list.append(row);
    }
    box.append(list);
    return box;
  }

  return { open, act, update, robot, wagonList };
}
