// Sowia Farma — arkusze kopalni (Analiza 9, rozdz. 3.2–3.4, 5.3 i 8; etapy K3 i K5): Przedsionek (poziom 0 — wybór
// klasy, zestaw ekwipunku ze Skrzyni górniczej, „Schodzę!”), wybór rzeczy do slotu (rzeczy innych klas wyszarzone
// z dopiskiem „Tylko dla …”), pytanie o powrót na powierzchnię, wynik wyprawy, wybór Iskierki wyprawy, wózek Kreta
// Wiesława i skrzynia-zagadka. Okna jak reszta Farmy (`sheets.show` — jedno naraz); czynności przez czyste funkcje
// z sim/mine.js.
import { dziupaki, plural, reasonText, usesText } from "../config.js";
import { itemInfo } from "../data/items.js";
import { mineOpen } from "../sim/economy.js";
import { forestOpen } from "../sim/forest.js";
import {
  BASIC_CLASS_IDS,
  CLASSES,
  GEAR,
  LOOKS,
  LOOK_IDS,
  PREMIUM_CLASS_IDS,
  REWARD_CLASS_IDS,
  PLACES,
  PLACE_IDS,
  PLACE_TEXTS,
  POTIONS,
  PUZZLE_SYMBOLS,
  SLOTS,
  SPARKS,
  canUse,
  isSpecialClass,
  onlyFor,
} from "../data/mine.js";
import {
  bagMeals,
  canStartRun,
  chooseMeal,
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
  nextPlace,
  openPlaces,
  packedMeal,
  placeBest,
  toggleLook,
  usesLeft,
} from "../sim/mine.js";
import { mealEffectsText } from "../data/recipes.js";
import { budWorksFor } from "../data/tree.js";
import { CURES } from "../data/clinic.js";
import { activeCure } from "../sim/cures.js";
import { kitchenOpen } from "../sim/kitchen.js";
import { treeView } from "../sim/tree.js";
import { iconRatio } from "./icons.js";
import { button, el, finishRow, picture, svgSpan } from "./sheets.js";
import { treeIcon } from "./tree-icons.js";
import { classIcon, clinicIcon, heartsRow, lockIcon, placeIcon, sparkleIcon } from "./svg-icons.js";

const SLOT_NAMES = Object.freeze({ bron: "Broń", reka: "Druga ręka", stroj: "Strój", amulet: "Amulet", pas: "Pas" });
const PIC_PX = 40;

const SYMBOL_NAMES = Object.freeze({ ksiezyc: "Księżyc", gwiazda: "Gwiazda", lisc: "Liść", krysztal: "Kryształ" });

const nameOf = (id) => GEAR[id]?.name || POTIONS[id]?.name || itemInfo(id).name;
// Serduszka (etap P9 — rysowane SVG zamiast emoji): `halves` — zdrowie w połówkach (Sowie Drzewko daje po ½ — P8).
const heartsSpan = (halves) => svgSpan(heartsRow(halves), "farma-svg farma-mine-hearts");
const budsText = (count) => `${count} ${plural(count, ["pąk", "pąki", "pąków"])}`;
const runsText = (count) => `${count} ${plural(count, ["wyprawa", "wyprawy", "wypraw"])}`;
/**
 * Ile zostało rzeczy za Wypluffki — wyprawy (bronie na wyprawy), rzuty (Kapeć) albo uderzenia (Packa) — i broni za
 * Dziupaki (użycia — punkt 6.13).
 */
const premiumLeft = (id, count) =>
  GEAR[id]?.uses
    ? usesText(count)
    : GEAR[id]?.premium === "runs"
      ? runsText(count)
      : `${count} ${plural(count, id === "bron:kapec" ? ["rzut", "rzuty", "rzutów"] : ["uderzenie", "uderzenia", "uderzeń"])}`;
// Sloty klas premium i klasy-nagrody: bez drugiej ręki i stroju (mają własny strój — rozdz. 6.5).
const slotsOf = (cls) => (isSpecialClass(cls) ? SLOTS.filter((slot) => slot === "bron" || slot === "amulet") : SLOTS);

/**
 * `ctx`: { sheets, state(), items, refresh(), toast(), play(), onStart(cls), onLeave(), byLift() (Sówka zjechała windą eventu), onSurface(), onSpark(id),
 * onEquip(), onBuy(key) (zakup u Kreta Wiesława), onPuzzle(order) → wynik `solvePuzzle`, onTree() — arkusz Sowiego
 * Drzewka (P8) }.
 */
export function createMineSheets(ctx) {
  const pic = (id) => picture(id ? ctx.items.gearCanvas(id, PIC_PX * iconRatio()) : null);
  const lootPic = (key) => picture(ctx.items.canvasFor(key, PIC_PX * iconRatio()));

  /**
   * Drogowskaz (K5b): karty miejsc wypraw — nazwa, łupy, rekord; zamknięte — kłódka i warunek (rekord w kopalni),
   * „wkrótce” — jeszcze nie w grze. Miejsce eventu (Neonowo) ma kartę tylko wtedy, gdy jest otwarte, a przed otwarciem
   * kopalni jest jedyną kartą.
   */
  function placeCards(state) {
    const mine = mineOf(state);
    const box = el("div", "farma-mine-places");
    box.append(el("p", "farma-mine-places-title", "Dokąd dziś?"));
    const row = el("div", "farma-mine-place-row");
    const current = nextPlace(state);
    const places = openPlaces(state);
    for (const id of PLACE_IDS) {
      const info = PLACES[id];
      const open = places.includes(id);
      if (!open && (info.event || !mineOpen(state))) continue;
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
      const note = el("span", "farma-mine-place-note");
      if (!open || info.soon) note.append(svgSpan(lockIcon()), " ");
      note.append(
        info.soon ? "wkrótce" : open ? `rekord: ${best ? `−${best}` : "brak"}` : `rekord −${info.open} w kopalni`,
      );
      card.append(
        svgSpan(placeIcon(id, { big: true }), "farma-svg farma-mine-class-icon"),
        el("strong", "", info.name),
        el("span", "farma-mine-class-short", info.short),
        note,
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
    card.className = `farma-mine-class${id === chosen ? " is-chosen" : ""}${info.premium ? " is-premium" : ""}${info.nagroda ? " is-reward" : ""}${ready ? "" : " is-locked"}`;
    card.setAttribute("aria-pressed", String(id === chosen));
    // Nazwa w częściach po łącznikach i spacjach („Sowa-” „Ogrodniczka-” „Ninja”) — na wąskim telefonie łamie się
    // między nimi, a w środku słowa tylko wtedy, gdy samo słowo się nie mieści.
    const name = el("strong", "");
    info.name.split(" ").forEach((word, index) => {
      if (index) name.append(" ");
      for (const part of word.split(/(?<=-)/)) name.append(el("span", "farma-mine-class-part", part));
    });
    card.append(
      svgSpan(classIcon(id, { big: true }), "farma-svg farma-mine-class-icon"),
      name,
      heartsSpan(info.hearts * 2),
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
    const place = nextPlace(state);
    const content = el("div", "farma-mine-lobby");
    content.append(
      el(
        "p",
        "farma-note",
        `Rekord w kopalni: ${mine.best ? `−${mine.best}` : "jeszcze brak"} · Wypraw: ${mine.runs}. Wybierz miejsce, klasę i ekwipunek ze Skrzyni górniczej, potem „Schodzę!”.`,
      ),
    );
    content.append(placeCards(state));
    const cards = el("div", "farma-mine-classes");
    for (const id of BASIC_CLASS_IDS) cards.append(classCard(mine, id, cls));
    content.append(cards);
    // Klasa zdobyta w Sowim Evencie (nagroda na zawsze): osobny rząd, tylko gdy gracz ją ma.
    const won = REWARD_CLASS_IDS.filter((id) => classReady(mine, id));
    if (won.length) {
      const rewards = el("div", "farma-mine-classes is-reward");
      for (const id of won) rewards.append(classCard(mine, id, cls));
      content.append(el("p", "farma-mine-places-title", "Nagroda z Sowiego Eventu · na zawsze"), rewards);
    }
    // Klasy premium za Wypluffki (rozdz. 6.5): osobny rząd kart ze złotą ramką.
    const premium = el("div", "farma-mine-classes is-premium");
    premium.dataset.minePremium = "1";
    for (const id of PREMIUM_CLASS_IDS) premium.append(classCard(mine, id, cls));
    content.append(el("p", "farma-mine-places-title", "Klasy premium · na jedną wyprawę"), premium);
    content.append(treeButton(state, cls));
    if (cls) {
      const loadout = mine.loadouts[cls];
      // Z pąkami Sowiego Drzewka (P8) — tak, jak policzy je wyprawa (`startRun` zapamiętuje drzewko).
      // …i z daniem z Koszyka na drogę (KU4), jeśli jest jeszcze w plecaku.
      const stats = heroStats(mine, cls, undefined, [], state.tree?.buds || [], packedMeal(state));
      const note = el("p", "farma-note farma-mine-stats");
      note.append(
        `${CLASSES[cls].name}: `,
        svgSpan(heartsRow(stats.maxHp)),
        ` · obrażenia ${Math.round(stats.damage * 10) / 10} · zasięg ${stats.range}${stats.pull ? ` · przyciąga z ${stats.pull}` : ""}${CLASSES[cls].premium ? ` · zostało: ${runsText(classRuns(mine, cls))} (zejście zużywa jedną)` : ""}.`,
      );
      content.append(note);
      const list = el("ul", "farma-items farma-mine-slots");
      for (const slot of slotsOf(cls)) {
        const id = loadout[slot];
        const item = el("li", "farma-item");
        item.dataset.mineSlot = slot;
        // Broń za Dziupaki (punkt 6.13) — ile użyć zostało.
        const uses = GEAR[id]?.uses ? ` · ${usesText(usesLeft(mine, id))}` : "";
        item.append(
          pic(id),
          el("span", "farma-item-name", id ? nameOf(id) : "—"),
          el("span", "farma-price", `${SLOT_NAMES[slot]}${uses}`),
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
      const basket = mealRow(state);
      if (basket) content.append(basket);
      // Zabieg dnia z Przychodni „Anty-Bul” (2026-12-23) — zapisuje się przy zejściu i działa do końca wyprawy.
      const cure = activeCure(state);
      if (cure && CURES[cure].mine) {
        const note = el("p", "farma-note farma-mine-cure");
        note.append(svgSpan(clinicIcon()), ` Zabieg dnia: ${CURES[cure].name} — ${CURES[cure].mine}.`);
        content.append(note);
      }
    }
    content.append(...looks(mine));
    const check = canStartRun(state);
    if (cls && !check.ok) content.append(el("p", "farma-note farma-mine-why", reasonText(check.reason)));
    return ctx.sheets.show({
      title: "Przedsionek · poziom 0",
      content,
      className: "is-mine-lobby",
      actions: [
        // Wyjście: od listu Wujka o Lesie (L2) kopalnia stoi na pierwszej polanie Lasu — „Do Lasu”; windą — do Sowiogrodu.
        {
          label: ctx.byLift?.() ? "Do Sowiogrodu" : forestOpen(state) ? "Do Lasu" : "Na farmę",
          data: { mineLeave: "1" },
          onClick: (done) => (done(), ctx.onLeave()),
        },
        {
          label: cls ? PLACE_TEXTS[place].go : "Najpierw wybierz klasę",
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
    // Rzeczy innych klas wyszarzone; klasa premium i klasa-nagroda widzą tylko swoje, a ich rzeczy — tylko one same.
    const shown = (id) =>
      canUse(cls, id) || (!isSpecialClass(cls) && GEAR[id].classes.some((other) => !isSpecialClass(other)));
    const ids =
      slot === "pas"
        ? Object.keys(POTIONS).filter((id) => owns(mine, id))
        : Object.keys(GEAR).filter((id) => GEAR[id].slot === slot && owns(mine, id) && shown(id));
    ids.sort((a, b) => Number(canUse(cls, b)) - Number(canUse(cls, a)));
    for (const id of ids) {
      const usable = canUse(cls, id);
      const item = el("li", `farma-item${usable ? "" : " is-locked"}`);
      item.dataset.mineItem = id;
      const left = GEAR[id]?.uses
        ? premiumLeft(id, usesLeft(mine, id))
        : GEAR[id]?.premium
          ? premiumLeft(id, mine.premium[id] || 0)
          : slot === "pas"
            ? `× ${mine.stash[id] || 0}`
            : "";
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

  /** Bonusy dania na wyprawę dla jego jakości: „Serduszko: +½ serduszka · Szybkość: +6% szybkości”. */
  const mealBonus = (key) => mealEffectsText(itemInfo(key).recipe.effects, itemInfo(key).quality);

  /**
   * Koszyk na drogę (etap 4, KU4; Analiza 10, rozdz. 4.6): rząd `[data-mine-meal]` w Przedsionku — ikona dania, nazwa
   * z bonusami albo podpowiedź, „Wybierz” (`data-mine-change="meal"`). Bez Kuchni i bez dań w plecaku rzędu nie ma.
   */
  function mealRow(state) {
    const meals = bagMeals(state);
    if (!kitchenOpen(state) && !meals.length) return null;
    const meal = packedMeal(state);
    const list = el("ul", "farma-items farma-mine-meal");
    const item = el("li", "farma-item");
    item.dataset.mineMeal = meal || "";
    item.append(
      meal ? lootPic(meal) : picture(null),
      el("span", "farma-item-name", meal ? `Koszyk na drogę: ${itemInfo(meal).name}` : "Koszyk na drogę: pusty"),
      el(
        "span",
        "farma-price",
        meal
          ? `Sówka zje je przy zejściu — ${mealBonus(meal)}`
          : meals.length
            ? "Wybierz danie z plecaka — Sówka zje je przy zejściu i będzie silniejsza do końca wyprawy."
            : "Ugotuj danie w Kuchni i weź je w plecaku — doda sił na wyprawę.",
      ),
    );
    item.append(button(meal ? "Zmień" : "Wybierz", () => mealPicker(), { data: { mineChange: "meal" } }));
    list.append(finishRow(item));
    return list;
  }

  /** Wybór dania do Koszyka na drogę: dania z plecaka (ikona, nazwa × ile, bonusy), „Weź” / „Wybrane”. */
  function mealPicker() {
    const state = ctx.state();
    const chosen = packedMeal(state);
    const content = el("div");
    content.append(
      el(
        "p",
        "farma-note",
        "Jedno danie na wyprawę: Sówka zje je przy „Schodzę!”, a bonus działa do końca wyprawy (łączy się z Iskierkami i Sowim Drzewkiem).",
      ),
    );
    const list = el("ul", "farma-items");
    for (const { key, count } of bagMeals(state)) {
      const item = el("li", `farma-item${key === chosen ? " is-chosen" : ""}`);
      item.dataset.mealOption = key;
      item.append(
        lootPic(key),
        el("span", "farma-item-name", `${itemInfo(key).name} × ${count}`),
        el("span", "farma-price", mealBonus(key)),
      );
      item.append(
        button(
          key === chosen ? "Wybrane" : "Weź",
          () => {
            const result = chooseMeal(ctx.state(), key);
            if (!result.ok) ctx.toast(reasonText(result.reason));
            ctx.onEquip();
            lobby();
          },
          { disabled: key === chosen, data: { mealPick: key } },
        ),
      );
      list.append(finishRow(item));
    }
    if (!list.children.length)
      list.append(
        el(
          "li",
          "farma-empty",
          "W plecaku nie ma dań. Ugotuj coś w Kuchni w domu (albo przełóż danie ze skrzyni do plecaka).",
        ),
      );
    content.append(list);
    return ctx.sheets.show({
      title: "Koszyk na drogę",
      content,
      className: "is-mine-pick",
      actions: [
        {
          label: "Bez dania",
          data: { mealNone: "1" },
          onClick: (done) => {
            chooseMeal(ctx.state(), null);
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
    // Koszyk na drogę (KU4): danie zjedzone na tej wyprawie.
    if (last.meal && itemInfo(last.meal).recipe) {
      const meal = el("p", "farma-note", `Danie: ${itemInfo(last.meal).name} — ${mealBonus(last.meal)}.`);
      meal.dataset.mineResultMeal = last.meal;
      content.append(meal);
    }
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
        svgSpan(sparkleIcon({ big: true }), "farma-svg farma-mine-spark"),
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

  return { lobby, pickFor, mealPicker, surface, result, sparks, merchant, puzzle };
}
