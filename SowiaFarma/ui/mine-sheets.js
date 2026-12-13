// Sowia Farma — arkusze kopalni (Analiza 9, rozdz. 3.2–3.4, 5.3 i 8; etapy K3 i K5): Przedsionek (poziom 0 — wybór
// klasy, zestaw ekwipunku ze Skrzyni górniczej, „Schodzę!”), wybór rzeczy do slotu (rzeczy innych klas wyszarzone
// z dopiskiem „Tylko dla …”), pytanie o powrót na powierzchnię, wynik wyprawy, wybór Iskierki wyprawy, wózek Kreta
// Wiesława i skrzynia-zagadka. Okna jak reszta Farmy (`sheets.show` — jedno naraz); czynności przez czyste funkcje
// z sim/mine.js.
import { dziupaki, plural, reasonText } from "../config.js";
import { itemInfo } from "../data/items.js";
import {
  BASIC_CLASS_IDS,
  CLASSES,
  GEAR,
  LOOKS,
  LOOK_IDS,
  PREMIUM_CLASS_IDS,
  PLACES,
  PLACE_IDS,
  POTIONS,
  PUZZLE_SYMBOLS,
  SLOTS,
  SPARKS,
  canUse,
  onlyFor,
} from "../data/mine.js";
import {
  canStartRun,
  choosePlace,
  chooseClass,
  classReady,
  classRuns,
  equip,
  heroStats,
  lookOn,
  merchantOffers,
  mineOf,
  owns,
  placeBest,
  placeOpen,
  toggleLook,
} from "../sim/mine.js";
import { budWorksFor } from "../data/tree.js";
import { treeView } from "../sim/tree.js";
import { iconRatio } from "./icons.js";
import { button, el, finishRow, picture, svgSpan } from "./sheets.js";
import { treeIcon } from "./tree-icons.js";

const SLOT_NAMES = Object.freeze({ bron: "Broń", reka: "Druga ręka", stroj: "Strój", amulet: "Amulet", pas: "Pas" });
const CLASS_ICONS = Object.freeze({
  wojowniczka: "🛡️",
  czarodziejka: "🪄",
  poszukiwaczka: "🧭",
  astronautka: "🚀",
  piratka: "🏴‍☠️",
  ogrodniczka: "🥷",
});
const PLACE_ICONS = Object.freeze({ kopalnia: "⛏️", las: "🌲", grota: "🏔️", lochy: "🏰" });
const PIC_PX = 40;

const SYMBOL_NAMES = Object.freeze({ ksiezyc: "Księżyc", gwiazda: "Gwiazda", lisc: "Liść", krysztal: "Kryształ" });

const nameOf = (id) => GEAR[id]?.name || POTIONS[id]?.name || itemInfo(id).name;
const hearts = (count) => "❤".repeat(count);
// Serduszka z połówką (Sowie Drzewko daje po ½ serduszka — P8): „❤❤❤½”; `halves` — zdrowie w połówkach.
const heartsHalf = (halves) => `${hearts(Math.floor(halves / 2))}${halves % 2 ? "½" : ""}`;
const budsText = (count) => `${count} ${plural(count, ["pąk", "pąki", "pąków"])}`;
const runsText = (count) => `${count} ${plural(count, ["wyprawa", "wyprawy", "wypraw"])}`;
/** Ile zostało rzeczy za Wypluffki: wyprawy (bronie na wyprawy), rzuty (Kapeć) albo uderzenia (Packa). */
const premiumLeft = (id, count) =>
  GEAR[id]?.premium === "runs"
    ? runsText(count)
    : `${count} ${plural(count, id === "bron:kapec" ? ["rzut", "rzuty", "rzutów"] : ["uderzenie", "uderzenia", "uderzeń"])}`;
// Sloty klas premium: bez drugiej ręki i stroju (mają własny strój — rozdz. 6.5).
const slotsOf = (cls) => (CLASSES[cls]?.premium ? SLOTS.filter((slot) => slot === "bron" || slot === "amulet") : SLOTS);

/**
 * `ctx`: { sheets, state(), items, refresh(), toast(), play(), onStart(cls), onLeave(), onSurface(), onSpark(id),
 * onEquip(), onBuy(key) (zakup u Kreta Wiesława), onPuzzle(order) → wynik `solvePuzzle`, onTree() — arkusz Sowiego
 * Drzewka (P8) }.
 */
export function createMineSheets(ctx) {
  const pic = (id) => picture(id ? ctx.items.gearCanvas(id, PIC_PX * iconRatio()) : null);
  const lootPic = (key) => picture(ctx.items.canvasFor(key, PIC_PX * iconRatio()));

  /**
   * Drogowskaz (K5b): karty miejsc wypraw — nazwa, łupy, rekord; zamknięte — kłódka i warunek (rekord w kopalni),
   * „wkrótce” — jeszcze nie w grze.
   */
  function placeCards(mine) {
    const box = el("div", "farma-mine-places");
    box.append(el("p", "farma-mine-places-title", "Dokąd dziś?"));
    const row = el("div", "farma-mine-place-row");
    const current = placeOpen(mine, mine.place) ? mine.place : "kopalnia";
    for (const id of PLACE_IDS) {
      const info = PLACES[id];
      const open = placeOpen(mine, id);
      const card = button(
        "",
        () => {
          const result = choosePlace(ctx.state(), id);
          if (!result.ok) {
            ctx.toast(
              info.soon
                ? `${info.name} — wkrótce otwarcie!`
                : `${info.name} — otworzy się przy rekordzie −${info.open} w kopalni.`,
            );
            return;
          }
          ctx.play("klik", { volume: 0.4 });
          ctx.onEquip();
          lobby();
        },
        { data: { minePlace: id } },
      );
      card.className = `farma-mine-place${id === current ? " is-chosen" : ""}${open ? "" : " is-locked"}`;
      card.setAttribute("aria-pressed", String(id === current));
      const best = placeBest(mine, id);
      const note = info.soon
        ? "🔒 wkrótce"
        : open
          ? `rekord: ${best ? `−${best}` : "brak"}`
          : `🔒 rekord −${info.open} w kopalni`;
      card.append(
        el("span", "farma-mine-class-icon", PLACE_ICONS[id] || "🧭"),
        el("strong", "", info.name),
        el("span", "farma-mine-class-short", info.short),
        el("span", "farma-mine-place-note", note),
      );
      row.append(card);
    }
    box.append(row);
    return box;
  }

  /**
   * Karta klasy: ikonka, nazwa, serduszka, jedno zdanie; klasa premium — złota ramka i „zostało: N wypraw”, a bez
   * wypraw — wyszarzona z dopiskiem „W Sowim Butiku” (stuknięcie mówi, skąd ją wziąć).
   */
  function classCard(mine, id, chosen) {
    const info = CLASSES[id];
    const ready = classReady(mine, id);
    const card = button(
      "",
      () => {
        const result = chooseClass(ctx.state(), id);
        if (!result.ok) {
          ctx.toast(reasonText(result.reason));
          return;
        }
        ctx.play("klik", { volume: 0.4 });
        ctx.onEquip();
        lobby();
      },
      { data: { mineClass: id } },
    );
    card.className = `farma-mine-class${id === chosen ? " is-chosen" : ""}${info.premium ? " is-premium" : ""}${ready ? "" : " is-locked"}`;
    card.setAttribute("aria-pressed", String(id === chosen));
    // Nazwa w częściach po łącznikach i spacjach („Sowa-” „Ogrodniczka-” „Ninja”) — na wąskim telefonie łamie się
    // między nimi, a w środku słowa tylko wtedy, gdy samo słowo się nie mieści.
    const name = el("strong", "");
    info.name.split(" ").forEach((word, index) => {
      if (index) name.append(" ");
      for (const part of word.split(/(?<=-)/)) name.append(el("span", "farma-mine-class-part", part));
    });
    card.append(
      el("span", "farma-mine-class-icon", CLASS_ICONS[id]),
      name,
      el("span", "farma-mine-hearts", hearts(info.hearts)),
      el("span", "farma-mine-class-short", info.short),
    );
    if (info.premium) {
      const note = el(
        "span",
        "farma-mine-class-runs",
        ready ? `zostało: ${runsText(classRuns(mine, id))}` : "W Sowim Butiku",
      );
      note.dataset.mineClassRuns = String(ready ? classRuns(mine, id) : 0);
      card.append(note);
    }
    return card;
  }

  /**
   * Przycisk Sowiego Drzewka w Przedsionku (P8): rysunek drzewka, ile pąków działa wybraną klasą (bez klasy — pąki
   * ogólne) i ile jest wolnych listków; stuknięcie — arkusz drzewka z „Wróć” do Przedsionka.
   */
  function treeButton(state, cls) {
    const view = treeView(state);
    const working = view.buds.filter((id) => budWorksFor(id, cls)).length;
    const node = button("", () => (ctx.play("lisc", { volume: 0.4, pitch: 1.1 }), ctx.onTree()), {
      data: { mineTree: String(working) },
    });
    node.className = `farma-mine-tree${view.ready ? " is-ready" : ""}`;
    node.append(
      svgSpan(treeIcon({ big: true }), "farma-svg"),
      el("strong", "", "Sowie Drzewko"),
      el(
        "small",
        "",
        `${budsText(working)} ${cls ? "działa tą klasą" : "ogólnych"} · wolne listki: ${view.free}${view.ready ? " — rozwiń pąk!" : ""}`,
      ),
    );
    return node;
  }

  /** Przedsionek: drogowskaz (miejsce wyprawy), karty klas, zestaw wybranej klasy i „Schodzę!”. */
  function lobby() {
    const state = ctx.state();
    const mine = mineOf(state);
    // Klasa premium bez wypraw (zapas się skończył) — jak „nie wybrano klasy”.
    const cls = mine.cls && classReady(mine, mine.cls) ? mine.cls : null;
    const place = placeOpen(mine, mine.place) ? mine.place : "kopalnia";
    const content = el("div", "farma-mine-lobby");
    content.append(
      el(
        "p",
        "farma-note",
        `Rekord w kopalni: ${mine.best ? `−${mine.best}` : "jeszcze brak"} · Wypraw: ${mine.runs}. Wybierz miejsce, klasę i ekwipunek ze Skrzyni górniczej, potem „Schodzę!”.`,
      ),
    );
    content.append(placeCards(mine));
    const cards = el("div", "farma-mine-classes");
    for (const id of BASIC_CLASS_IDS) cards.append(classCard(mine, id, cls));
    content.append(cards);
    // Klasy premium za Wypluffki (rozdz. 6.5): osobny rząd kart ze złotą ramką.
    const premium = el("div", "farma-mine-classes is-premium");
    premium.dataset.minePremium = "1";
    for (const id of PREMIUM_CLASS_IDS) premium.append(classCard(mine, id, cls));
    content.append(el("p", "farma-mine-places-title", "Klasy premium · na jedną wyprawę"), premium);
    content.append(treeButton(state, cls));
    if (cls) {
      const loadout = mine.loadouts[cls];
      // Z pąkami Sowiego Drzewka (P8) — tak, jak policzy je wyprawa (`startRun` zapamiętuje drzewko).
      const stats = heroStats(mine, cls, undefined, [], state.tree?.buds || []);
      content.append(
        el(
          "p",
          "farma-note",
          `${CLASSES[cls].name}: ${heartsHalf(stats.maxHp)} · obrażenia ${Math.round(stats.damage * 10) / 10} · zasięg ${stats.range}${stats.pull ? ` · przyciąga z ${stats.pull}` : ""}${CLASSES[cls].premium ? ` · zostało: ${runsText(classRuns(mine, cls))} (zejście zużywa jedną)` : ""}.`,
        ),
      );
      const list = el("ul", "farma-items farma-mine-slots");
      for (const slot of slotsOf(cls)) {
        const id = loadout[slot];
        const item = el("li", "farma-item");
        item.dataset.mineSlot = slot;
        item.append(
          pic(id),
          el("span", "farma-item-name", id ? nameOf(id) : "—"),
          el("span", "farma-price", SLOT_NAMES[slot]),
        );
        item.append(button("Zmień", () => pickFor(cls, slot), { data: { mineChange: slot } }));
        list.append(finishRow(item));
      }
      loadout.pas.forEach((id, index) => {
        const item = el("li", "farma-item");
        item.dataset.mineSlot = `pas${index}`;
        const count = id ? mine.stash[id] || 0 : 0;
        item.append(
          pic(id),
          el("span", "farma-item-name", id ? `${nameOf(id)} × ${count}` : "puste"),
          el("span", "farma-price", `Pas — miejsce ${index + 1}`),
        );
        item.append(button("Zmień", () => pickFor(cls, "pas", index), { data: { mineChange: `pas${index}` } }));
        list.append(finishRow(item));
      });
      content.append(list);
    }
    content.append(...looks(mine));
    const check = canStartRun(state);
    if (cls && !check.ok) content.append(el("p", "farma-note farma-mine-why", reasonText(check.reason)));
    return ctx.sheets.show({
      title: "Przedsionek · poziom 0",
      content,
      className: "is-mine-lobby",
      actions: [
        { label: "Na farmę", data: { mineLeave: "1" }, onClick: (done) => (done(), ctx.onLeave()) },
        {
          label: cls
            ? place === "las"
              ? "Idę do lasu! ↓"
              : place === "grota"
                ? "Idę do groty! ↓"
                : place === "lochy"
                  ? "Schodzę do lochów! ↓"
                  : "Schodzę! ↓"
            : "Najpierw wybierz klasę",
          primary: true,
          disabled: !cls || !check.ok,
          data: { mineGo: "1" },
          onClick: (done) => (done(), ctx.onStart(cls)),
        },
      ],
    });
  }

  /**
   * Wygląd z Sowiego Butiku (K8): kupione rzeczy „tylko wygląd” — „Zdejmij” / „Załóż” (`data-mine-look`,
   * `aria-pressed`). Bez kupionych rzeczy sekcji nie ma.
   */
  function looks(mine) {
    const owned = LOOK_IDS.filter((id) => (mine.looks || []).includes(id));
    if (!owned.length) return [];
    const list = el("ul", "farma-items farma-mine-looks");
    for (const id of owned) {
      const on = lookOn(mine, id);
      const item = el("li", "farma-item");
      item.dataset.mineLookItem = id;
      item.append(pic(id), el("span", "farma-item-name", LOOKS[id].name), el("span", "farma-price", LOOKS[id].note));
      const toggle = button(
        on ? "Zdejmij" : "Załóż",
        () => {
          const result = toggleLook(ctx.state(), id);
          if (!result.ok) ctx.toast(reasonText(result.reason));
          else ctx.play("klik", { volume: 0.4 });
          ctx.onEquip();
          lobby();
        },
        { data: { mineLook: id } },
      );
      toggle.setAttribute("aria-pressed", String(on));
      item.append(toggle);
      list.append(finishRow(item));
    }
    return [el("p", "farma-mine-places-title", "Wygląd z Sowiego Butiku · tylko wygląd"), list];
  }

  /** Wybór rzeczy do slotu: rzeczy tej klasy, potem wyszarzone innych klas („Tylko dla …”), „Zdejmij”. */
  function pickFor(cls, slot, index = 0) {
    const state = ctx.state();
    const mine = mineOf(state);
    const content = el("div");
    const list = el("ul", "farma-items");
    // Rzeczy innych klas wyszarzone; klasa premium widzi tylko swoje, a rzeczy klas premium — tylko one same.
    const shown = (id) =>
      canUse(cls, id) || (!CLASSES[cls]?.premium && GEAR[id].classes.some((other) => !CLASSES[other].premium));
    const ids =
      slot === "pas"
        ? Object.keys(POTIONS).filter((id) => owns(mine, id))
        : Object.keys(GEAR).filter((id) => GEAR[id].slot === slot && owns(mine, id) && shown(id));
    ids.sort((a, b) => Number(canUse(cls, b)) - Number(canUse(cls, a)));
    for (const id of ids) {
      const usable = canUse(cls, id);
      const item = el("li", `farma-item${usable ? "" : " is-locked"}`);
      item.dataset.mineItem = id;
      const premium = GEAR[id]?.premium;
      const left = premium ? premiumLeft(id, mine.premium[id] || 0) : slot === "pas" ? `× ${mine.stash[id] || 0}` : "";
      item.append(
        pic(id),
        el("span", "farma-item-name", nameOf(id)),
        el("span", "farma-price", usable ? left || "Gotowe do założenia" : onlyFor(id)),
      );
      item.append(
        button(
          usable ? "Załóż" : "Nie",
          () => {
            const result = equip(ctx.state(), cls, slot, id, index);
            if (!result.ok) ctx.toast(reasonText(result.reason));
            ctx.onEquip();
            lobby();
          },
          { disabled: !usable, data: { mineWear: id } },
        ),
      );
      list.append(finishRow(item));
    }
    if (!ids.length)
      list.append(
        el("li", "farma-empty", "W Skrzyni górniczej nie ma jeszcze takich rzeczy — kupisz je w Kuźni w Sowiogrodzie."),
      );
    content.append(list);
    return ctx.sheets.show({
      title: `Skrzynia górnicza · ${SLOT_NAMES[slot]}`,
      content,
      className: "is-mine-pick",
      actions: [
        {
          label: "Zdejmij",
          onClick: (done) => {
            equip(ctx.state(), cls, slot, null, index);
            ctx.onEquip();
            done();
            lobby();
          },
        },
        { label: "Wróć", primary: true, onClick: (done) => (done(), lobby()) },
      ],
    });
  }

  /** Pytanie o powrót na powierzchnię (rozdz. 3.4). */
  function surface() {
    return ctx.sheets.show({
      title: "Wracasz na powierzchnię?",
      content: el("p", "farma-note", "Łupy z wyprawy zostają. Następna wyprawa zacznie się od poziomu 0."),
      className: "is-mine-surface",
      actions: [
        { label: "Zostaję", onClick: (done) => done() },
        { label: "Wracam ↑", primary: true, data: { mineSurface: "1" }, onClick: (done) => (done(), ctx.onSurface()) },
      ],
    });
  }

  /** Wynik wyprawy (rozdz. 8.4): najgłębiej (rekord), łupy z obrazkami, ćmy, bossy, kózki. */
  function result(last) {
    const content = el("div", "farma-mine-result");
    const where = last.place && last.place !== "kopalnia" ? `${PLACES[last.place]?.name || last.place} · ` : "";
    const head = el(
      "p",
      "farma-calendar-today",
      `Wyprawa nr ${last.no} · ${where}najgłębiej: −${last.deepest}${last.record ? " (rekord!)" : ""}`,
    );
    head.dataset.mineDeepest = String(last.deepest);
    content.append(head);
    if (last.reason === "faint")
      content.append(
        el(
          "p",
          "farma-note",
          last.helper
            ? "Sówka zemdlała — kózka-ratowniczka wyniosła ją na górę, a kózka-górniczka doniosła więcej: zostały trzy czwarte łupów."
            : "Sówka zemdlała — kózka-ratowniczka wyniosła ją na górę z połową łupów.",
        ),
      );
    const list = el("ul", "farma-items");
    if (last.money) {
      const item = el("li", "farma-item");
      item.append(
        picture(null),
        el("span", "farma-item-name", `${last.money} Dziupaków`),
        el("span", "farma-price", "do sakiewki"),
      );
      list.append(finishRow(item));
    }
    for (const [key, count] of Object.entries(last.loot || {})) {
      if (key === "dziupaki") continue;
      const item = el("li", "farma-item");
      item.dataset.mineLoot = key;
      item.append(
        lootPic(key),
        el("span", "farma-item-name", `${itemInfo(key).name} × ${count}`),
        el("span", "farma-price", last.places?.[key] === "skrzynia" ? "do skrzyni w domu" : "do plecaka"),
      );
      list.append(finishRow(item));
    }
    for (const id of last.gear || []) {
      const item = el("li", "farma-item");
      item.append(
        pic(id),
        el("span", "farma-item-name", nameOf(id)),
        el("span", "farma-price", "do Skrzyni górniczej"),
      );
      list.append(finishRow(item));
    }
    for (const id of last.fossils || []) {
      const item = el("li", "farma-item");
      item.append(
        lootPic(`skamienialosc:${id}`),
        el("span", "farma-item-name", itemInfo(`skamienialosc:${id}`).name),
        el("span", "farma-price", "do gabloty"),
      );
      list.append(finishRow(item));
    }
    if (!list.children.length) list.append(el("li", "farma-empty", "Tym razem bez łupów."));
    content.append(
      list,
      el("p", "farma-note", `Przepędzone ćmy: ${last.moths} · bossy: ${last.bosses} · uratowane kózki: ${last.goats}.`),
    );
    return ctx.sheets.show({
      title: "Wynik wyprawy",
      content,
      className: "is-mine-result",
      actions: [{ label: "Do domu", primary: true, data: { mineHome: "1" }, onClick: (done) => done() }],
    });
  }

  /** Iskierka wyprawy: wybór 1 z 3 (rozdz. 3.6). */
  function sparks(choices) {
    const content = el("div");
    content.append(el("p", "farma-note", "Działa do końca tej wyprawy."));
    const list = el("ul", "farma-items");
    for (const id of choices) {
      const item = el("li", "farma-item");
      item.dataset.spark = id;
      item.append(
        el("span", "farma-mine-spark", "✨"),
        el("span", "farma-item-name", SPARKS[id].name),
        el("span", "farma-price", SPARKS[id].text),
      );
      item.append(
        button("Biorę", () => (ctx.sheets.close(), ctx.onSpark(id)), { primary: true, data: { sparkTake: id } }),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return ctx.sheets.show({ title: "Iskierka wyprawy", content, className: "is-mine-sparks", actions: [] });
  }

  /**
   * Wózek Kreta Wiesława (rozdz. 5.3): herbatka, latarka, czasem nasiona — za Dziupaki z sakiewki. Rzeczy, które Sówka
   * już ma, i wyprzedane — wyszarzone; „Kupuję” przy za małej sakiewce mówi, czego brakuje.
   */
  function merchant() {
    const state = ctx.state();
    const content = el("div", "farma-mine-merchant");
    content.append(
      el("p", "farma-note", `„Dzień dobry, Sówko! Mam coś na drogę.” W sakiewce: ${dziupaki(state.money)}.`),
    );
    const list = el("ul", "farma-items");
    for (const offer of merchantOffers(state)) {
      const item = el("li", "farma-item");
      item.dataset.merchant = offer.key;
      const status =
        offer.reason === "juz-jest"
          ? "już masz"
          : offer.reason === "wyprzedane"
            ? "wyprzedane"
            : `${dziupaki(offer.price)} · zostało: ${offer.left}`;
      const only = onlyFor(offer.id);
      item.append(
        offer.id.startsWith("nasiona:") ? lootPic(offer.id) : pic(offer.id),
        el("span", "farma-item-name", nameOf(offer.id)),
        el("span", "farma-price", only ? `${status} · ${only}` : status),
      );
      const blocked = offer.reason === "juz-jest" || offer.reason === "wyprzedane";
      item.append(
        button("Kupuję", () => ctx.onBuy(offer.key), {
          primary: !offer.reason,
          disabled: blocked,
          data: { merchantBuy: offer.key },
        }),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return ctx.sheets.show({
      title: "Kret Wiesław",
      content,
      className: "is-mine-merchant",
      actions: [{ label: "Dziękuję!", data: { merchantClose: "1" }, onClick: (done) => done() }],
    });
  }

  /**
   * Skrzynia-zagadka (rozdz. 5.3): najpierw rysunek ze ściany (kolejność znaków) — „Pamiętam!” go zasłania i Sówka
   * stuka znaki po kolei. Po czwartym — `ctx.onPuzzle(order)`: dobrze — skrzynia się otwiera (arkusz zamyka main.js),
   * źle — bez kary, rysunek pokazuje się znowu.
   */
  function puzzle() {
    const order = mineOf(ctx.state()).run?.event?.order || [...PUZZLE_SYMBOLS];
    const symbolPic = (symbol) => picture(ctx.items.symbolCanvas(symbol, PIC_PX * iconRatio()));
    const content = el("div", "farma-mine-puzzle");
    const note = el("p", "farma-note");
    const row = el("div", "farma-mine-puzzle-row");
    const pad = el("div", "farma-mine-puzzle-pad");
    const tools = el("div", "farma-mine-puzzle-tools");
    content.append(note, row, pad, tools);
    let chosen = [];

    function look() {
      chosen = [];
      note.textContent = "Rysunek na ścianie: zapamiętaj kolejność znaków.";
      content.dataset.puzzleMode = "look";
      row.replaceChildren(
        ...order.map((symbol) => {
          const cell = el("span", "farma-mine-puzzle-cell is-shown");
          cell.dataset.puzzleShow = symbol;
          cell.setAttribute("aria-label", SYMBOL_NAMES[symbol]);
          cell.append(symbolPic(symbol));
          return cell;
        }),
      );
      pad.replaceChildren();
      tools.replaceChildren(button("Pamiętam!", () => solve(), { primary: true, data: { puzzleReady: "1" } }));
    }

    function solve() {
      note.textContent = "Stukaj znaki po kolei — tak jak na rysunku.";
      content.dataset.puzzleMode = "solve";
      row.replaceChildren(
        ...order.map((_, index) => {
          const cell = el("span", "farma-mine-puzzle-cell");
          if (chosen[index]) cell.append(symbolPic(chosen[index]));
          else cell.append(el("span", "farma-mine-puzzle-empty", "?"));
          return cell;
        }),
      );
      pad.replaceChildren(
        ...PUZZLE_SYMBOLS.map((symbol) => {
          const key = button(
            "",
            () => {
              chosen.push(symbol);
              ctx.play("klik", { volume: 0.4 });
              if (chosen.length < order.length) return solve();
              const result = ctx.onPuzzle([...chosen]);
              if (!result?.ok) look();
            },
            { disabled: chosen.includes(symbol), data: { puzzleSymbol: symbol } },
          );
          key.className = "farma-mine-puzzle-key";
          key.setAttribute("aria-label", SYMBOL_NAMES[symbol]);
          key.append(symbolPic(symbol), el("span", "", SYMBOL_NAMES[symbol]));
          return key;
        }),
      );
      tools.replaceChildren(
        button("Od nowa", () => ((chosen = []), solve()), { disabled: !chosen.length, data: { puzzleReset: "1" } }),
        button("Zerknij na rysunek", () => look(), { data: { puzzleLook: "1" } }),
      );
    }

    look();
    return ctx.sheets.show({
      title: "Skrzynia-zagadka",
      content,
      className: "is-mine-puzzle",
      actions: [{ label: "Później", onClick: (done) => done() }],
    });
  }

  return { lobby, pickFor, surface, result, sparks, merchant, puzzle };
}
