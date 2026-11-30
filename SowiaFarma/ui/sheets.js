// Sowia Farma — arkusze od dołu ekranu (Analiza 8, rozdz. 5.2, 6, 9.2, 11.3, 12): „Poranek”, „Kończysz dzień?”,
// plecak, prognoza, mapa (szybka podróż i ustawienia Farmy), dom i szklarnia (w etapie F2 jako arkusze z miejscami na
// rośliny — wnętrza na płótnie w F4), miasteczko Sowiogród ze sklepami (ulica z mieszkańcami — F5) i opis kafelka po
// przytrzymaniu. Arkusze to wspólne okna `openModal` (shared/ui/modal.js): duże wiersze, cena w Dziupakach, „Kup” /
// „Kup ×5”. Wszystkie czynności idą przez czyste funkcje z sim/ — arkusz tylko je wywołuje i odświeża się.
import { openModal } from "../../shared/ui/index.js";
import { AREAS, dziupaki, reasonText } from "../config.js";
import { DECOR, PREMIUM_TOOLS, itemInfo } from "../data/items.js";
import { CROP_BOX } from "../render/crops.js";
import { SHOPS, TOWN_NAME, weatherQuip } from "../data/npcs.js";
import { plantById, stageOf } from "../data/plants.js";
import { DOM_NAMES } from "../data/upgrades.js";
import { autoAct, isReady, moveChest, pickUp, setPremium, storeAllCrops, uproot } from "../sim/actions.js";
import { tilesOf } from "../sim/areas.js";
import { bagCapacity, chestCapacity, slotsUsed } from "../sim/bag.js";
import {
  buy,
  deliverOrder,
  heartsToNext,
  rank,
  sell,
  sellAll,
  sellPrice,
  setDecor,
  shopOffers,
  shopOpen,
} from "../sim/economy.js";
import { WEATHERS } from "../sim/weather.js";
import { dayLabel, forecastDays, morningLines, shownPlant, sleepSummary, tileInfo } from "./texts.js";

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, onClick, { primary = false, disabled = false, data = null } = {}) {
  const node = el("button", primary ? "sowie-ui-button is-primary" : "sowie-ui-button", label);
  node.type = "button";
  node.disabled = disabled;
  if (data) Object.assign(node.dataset, data);
  node.addEventListener("click", onClick);
  return node;
}

/** Wiersz listy: [obrazek] [nazwa i cena jedna pod drugą] [przyciski obok siebie] — mieści się od 320 px. */
function finishRow(item) {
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

/**
 * Pole z obrazkiem rośliny (płótno z pamięci painter-a) w ramce `width` × `height` px — bez zniekształceń, środkiem
 * dolnej krawędzi na dole ramki (doniczka stoi dolną krawędzią na desce — uwaga D1a).
 */
function plantPicture(crops, plantId, stage, width = 40, height = 46, { onShelf = false } = {}) {
  const holder = el("span", "farma-pic");
  holder.style.width = `${width}px`;
  holder.style.height = `${height}px`;
  if (!plantId) return holder;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const unit = Math.min(width / CROP_BOX.width, height / CROP_BOX.height);
  // Na półce: pusty pasek pod linią ziemi obrazka chowa się pod deską — dno doniczki dotyka deski.
  if (onShelf) holder.style.marginBottom = `${-unit * CROP_BOX.base}px`;
  const source = crops.canvasFor(plantId, stage, unit * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.style.width = `${source.width / ratio}px`;
  canvas.style.height = `${source.height / ratio}px`;
  canvas.getContext("2d").drawImage(source, 0, 0);
  canvas.setAttribute("aria-hidden", "true");
  holder.append(canvas);
  return holder;
}

/** Wspólny kontekst arkuszy: { state(), crops, refresh(), toast(text), play(name), onSleep(), go(place) }. */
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
  const say = (result, okText) => {
    if (result.ok) {
      if (okText) ctx.toast(okText);
      ctx.play("zakup");
    } else ctx.toast(reasonText(result.reason));
    ctx.refresh();
    return result.ok;
  };

  // ---------- Poranek i sen ----------

  function morning(events, { onClose } = {}) {
    const state = ctx.state();
    const content = el("div", "farma-morning");
    const list = el("ul", "farma-lines");
    const letters = [];
    for (const line of morningLines(events)) {
      const item = el("li");
      item.append(el("span", "farma-line-icon", line.icon), el("span", "", line.text));
      list.append(finishRow(item));
      if (line.letter) letters.push(line.letter);
    }
    content.append(list);
    for (const letter of letters) {
      const card = el("article", "farma-letter");
      card.append(el("h3", "", letter.title), el("p", "", letter.text));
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
    return show({
      title: `Poranek · ${dayLabel(state.day)}`,
      content,
      className: "is-morning",
      actions: [{ label: "Do pracy!", primary: true, onClick: (done) => done() }],
      onClose,
    });
  }

  function sleep() {
    const state = ctx.state();
    const content = el("div", "farma-sleep");
    const list = el("ul", "farma-lines");
    for (const text of sleepSummary(state)) list.append(el("li", "", text));
    content.append(list);
    const days = forecastDays(state);
    if (days.length > 1) {
      const tomorrow = WEATHERS[days[1].weather];
      content.append(
        el("p", "farma-forecast-line", `Humbak w telewizorze: „Jutro ${tomorrow.name.toLowerCase()} ${tomorrow.icon}”`),
      );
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

  function bag() {
    const state = ctx.state();
    const content = el("div", "farma-bag");
    content.append(
      el("p", "farma-note", `Plecak: ${slotsUsed(state.bag)} / ${bagCapacity(state)} miejsc (stos do 99 sztuk).`),
    );
    const list = el("ul", "farma-items");
    const keys = Object.keys(state.bag).sort((a, b) => itemInfo(a).name.localeCompare(itemInfo(b).name, "pl"));
    if (!keys.length) list.append(el("li", "farma-empty", "Pusto. Nasiona kupisz w Kozim Sklepiku w Sowiogrodzie."));
    for (const key of keys) {
      const info = itemInfo(key);
      const item = el("li", "farma-item");
      item.append(
        plantPicture(ctx.crops, info.plant?.id, 4),
        el("span", "farma-item-name", info.name),
        el("strong", "", `× ${state.bag[key]}`),
      );
      const usable = ["nasiona", "sadzonka", "nawoz", "zraszacz", "strach"].includes(info.kind);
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
    content.append(list);
    const premium = Object.entries(state.premium.tools);
    if (premium.length) {
      const box = el("div", "farma-premium");
      box.append(el("h3", "", "Narzędzia za Wypluffki"));
      for (const [id, left] of premium) {
        const on = !state.premium.off.includes(id);
        const row = el("div", "farma-item");
        row.append(
          el("span", "farma-pic"),
          el("span", "farma-item-name", `${PREMIUM_TOOLS[id]?.name || id}: zostało ${left} użyć`),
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
    return show({
      title: "Plecak",
      content,
      className: "is-bag",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // ---------- Prognoza i mapa ----------

  function forecast() {
    const state = ctx.state();
    const content = el("div", "farma-forecast");
    const days = forecastDays(state);
    const row = el("ul", "farma-days");
    for (const day of days) {
      const weather = WEATHERS[day.weather];
      const item = el("li", "farma-forecast-day");
      item.append(
        el("span", "farma-day-icon", weather.icon),
        el("strong", "", day.label),
        el("span", "", weather.name),
      );
      row.append(item);
    }
    content.append(row, el("p", "farma-note", WEATHERS[state.weather.today].text));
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

  function map() {
    const state = ctx.state();
    const content = el("div", "farma-map");
    const places = [
      ["farma", "🌾 Farma", "Pole, ogród i studnia."],
      ["dom", "🏠 Dom", "Sen, skrzynia i rośliny w doniczkach."],
      [
        "szklarnia",
        "🪴 Szklarnia",
        state.levels.szklarnia ? "Rośnie tu wszystko przez cały rok." : "W ruinie — naprawi ją Puchacz Bartek.",
      ],
      ["miasteczko", `🏘️ ${TOWN_NAME}`, "Sklepy, targ w porcie i tablica zamówień."],
    ];
    const list = el("ul", "farma-places");
    for (const [id, label, text] of places) {
      const item = el("li");
      item.append(
        button(
          label,
          () => {
            close();
            ctx.go(id);
          },
          { data: { place: id } },
        ),
        el("span", "farma-note", text),
      );
      list.append(finishRow(item));
    }
    content.append(list);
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

  // ---------- Miejsca z doniczkami i stołami (dom, szklarnia) ----------

  function slotGrid(areaIds, { columns = 4 } = {}) {
    const state = ctx.state();
    const grid = el("div", "farma-slots");
    grid.style.setProperty("--columns", String(columns));
    for (const areaId of areaIds) {
      tilesOf(state.areas[areaId]).forEach((tile, index) => {
        const entry = plantById(tile.plant);
        const cell = el("button", "farma-slot");
        cell.type = "button";
        cell.dataset.slot = `${areaId}:${index}`;
        const stage = entry ? stageOf(entry, tile.age || 0) : null;
        const label = entry
          ? `${shownPlant(entry, tile.age).name}${isReady(tile) ? " ✨" : ""}`
          : areaId === "dom"
            ? "pusta doniczka"
            : "pusty stół";
        cell.append(el("span", "farma-slot-name", label));
        if (entry && !AREAS[areaId].alwaysWet)
          cell.append(
            el("span", (tile.wet || 0) > 0 ? "farma-wet is-wet" : "farma-wet", (tile.wet || 0) > 0 ? "💧" : "sucho"),
          );
        cell.append(
          entry ? plantPicture(ctx.crops, tile.plant, stage, 72, 86, { onShelf: true }) : el("span", "farma-pic"),
        );
        cell.classList.toggle("is-ready", isReady(tile));
        cell.addEventListener("click", () => {
          const result = ctx.act(areaId, index);
          if (!result.ok) ctx.toast(reasonText(result.reason));
          cell.replaceWith(slotGrid([areaId], { columns }).querySelector(`[data-slot="${areaId}:${index}"]`) || cell);
        });
        grid.append(cell);
      });
    }
    return grid;
  }

  function house() {
    const state = ctx.state();
    const content = el("div", "farma-house");
    content.append(
      el(
        "p",
        "farma-note",
        `${DOM_NAMES[state.levels.dom || 0]}. Stuknij doniczkę: podlej (starczy na 3 noce), zbierz sadzonkę albo kwiat, posadź wybraną sadzonkę.`,
      ),
    );
    content.append(slotGrid(["dom"], { columns: 3 }));
    const sleepSpot = DECOR[state.decor.spanie]?.name || "Łóżko";
    const owned = state.decor.owned.filter((key) => DECOR[key]?.slot === "spanie");
    if (owned.length > 1) {
      const choose = el("div", "farma-decor");
      choose.append(el("span", "farma-note", "Miejsce do spania:"));
      for (const key of owned) {
        const chip = button(
          DECOR[key].name,
          () => {
            setDecor(state, key);
            house();
          },
          { data: { decor: key } },
        );
        chip.setAttribute("aria-pressed", String(state.decor.spanie === key));
        choose.append(chip);
      }
      content.append(choose);
    }
    if ((state.levels.dom || 0) >= 1) {
      const days = forecastDays(state);
      const tv = el(
        "p",
        "farma-tv",
        `📺 „Prognoza z Zatoki”: ${days
          .slice(1)
          .map(
            (day) =>
              `${day.label.toLowerCase()} ${WEATHERS[day.weather].icon} ${WEATHERS[day.weather].name.toLowerCase()}`,
          )
          .join(", ")} — mówi humbak w okularach.`,
      );
      content.append(tv);
    }
    const chest = el("p", "farma-note", `Skrzynia: ${slotsUsed(state.chest)} / ${chestCapacity(state)} miejsc.`);
    content.append(chest);
    return show({
      title: "Dom",
      content,
      className: "is-house",
      actions: [
        {
          label: "Odłóż plony do skrzyni",
          onClick: () => {
            const result = storeAllCrops(state);
            ctx.toast(result.ok ? `Odłożone do skrzyni: ${result.moved}` : "Nie ma plonów do odłożenia.");
            house();
          },
        },
        {
          label: "Wyjmij ze skrzyni",
          onClick: () => chest_(),
        },
        { label: `Śpij (${sleepSpot})`, primary: true, onClick: () => sleep() },
      ],
    });
  }

  function chest_() {
    const state = ctx.state();
    const content = el("div", "farma-bag");
    const list = el("ul", "farma-items");
    const keys = Object.keys(state.chest).sort();
    if (!keys.length) list.append(el("li", "farma-empty", "Skrzynia jest pusta."));
    for (const key of keys) {
      const item = el("li", "farma-item");
      item.append(el("span", "farma-item-name", itemInfo(key).name), el("strong", "", `× ${state.chest[key]}`));
      item.append(
        button("Do plecaka", () => {
          say(moveChest(state, key, state.chest[key], "do-plecaka"));
          chest_();
        }),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return show({ title: "Skrzynia", content, actions: [{ label: "Wróć do domu", onClick: () => house() }] });
  }

  function greenhouse() {
    const state = ctx.state();
    const content = el("div", "farma-greenhouse");
    if (!state.levels.szklarnia) {
      content.append(
        el(
          "p",
          "",
          "Szklarnia ma dziurę w dachu i zbite szyby. Puchacz Bartek naprawi ją w Stolarni w Sowiogrodzie (15 dowolnych warzyw i trochę Dziupaków).",
        ),
      );
      return show({ title: "Szklarnia", content, actions: [{ label: "Zamknij", onClick: (done) => done() }] });
    }
    content.append(
      el(
        "p",
        "farma-note",
        "Bez deszczu i bez pór roku: posiej tu dowolne nasiona z plecaka. Stuknij stół — posiej (wybrane nasiona), podlej albo zbierz.",
      ),
    );
    content.append(slotGrid(["szklarnia"], { columns: Math.min(6, state.areas.szklarnia.w) }));
    if (state.levels.palmiarnia) content.append(el("h3", "", "Palmiarnia"), slotGrid(["palmiarnia"], { columns: 3 }));
    if (state.levels.akwarium) content.append(el("h3", "", "Akwarium-staw"), slotGrid(["staw"], { columns: 4 }));
    return show({
      title: "Szklarnia",
      content,
      className: "is-greenhouse",
      actions: [{ label: "Zamknij", onClick: (done) => done() }],
    });
  }

  // ---------- Miasteczko i sklepy ----------

  function town() {
    const state = ctx.state();
    const content = el("div", "farma-town");
    content.append(
      el(
        "p",
        "farma-note",
        `Ranga Miasteczka: ${rank(state)} · serduszka: ${state.town.hearts}${heartsToNext(state) !== null ? ` (do następnej: ${heartsToNext(state)})` : ""}. ${weatherQuip(state.weather.today)}`,
      ),
    );
    const list = el("ul", "farma-places");
    for (const [id, shop] of Object.entries(SHOPS)) {
      const item = el("li");
      const opened = shopOpen(state, id);
      item.append(
        button(
          `${shop.name}${shop.npc ? ` — ${shop.npc}` : ""}`,
          () => (id === "tablica" ? board() : id === "targ" ? market() : id === "kwiaciarnia" ? florist() : store(id)),
          { disabled: !opened, data: { shop: id } },
        ),
        el("span", "farma-note", opened ? shop.text : `Otworzy się przy Randze Miasteczka ${shop.rank}.`),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return show({
      title: TOWN_NAME,
      content,
      className: "is-town",
      actions: [{ label: "Wróć na farmę", onClick: (done) => done() }],
    });
  }

  const back = { label: `Wróć do ${TOWN_NAME.replace("ród", "rodu")}`, onClick: () => town() };

  function costText(offer) {
    if (offer.pending) return "Gotowe jutro rano";
    if (offer.max) return "Najwyższy poziom";
    const parts = [dziupaki(offer.cost?.money ?? offer.price)];
    for (const [key, count] of Object.entries(offer.cost?.items || {})) parts.push(`${count} × ${itemInfo(key).name}`);
    const names = { warzywo: "warzyw", kwiat: "kwiatów", owoc: "owoców", egzotyczna: "roślin szklarniowych" };
    for (const [category, count] of Object.entries(offer.cost?.anyCategory || {}))
      parts.push(`${count} dowolnych ${names[category] || category}`);
    return parts.join(" + ");
  }

  function store(shopId) {
    const state = ctx.state();
    const shop = SHOPS[shopId];
    const content = el("div", "farma-shop");
    content.append(
      el("p", "farma-npc", `${shop.npc}: „${shop.greetings[state.day % shop.greetings.length] || shop.text}”`),
    );
    content.append(el("p", "farma-note", `Masz: ${dziupaki(state.money)}`));
    const list = el("ul", "farma-items");
    const offers = shopOffers(state, shopId);
    if (!offers.length) list.append(el("li", "farma-empty", "Na razie nic tu nie ma."));
    for (const offer of offers) {
      const item = el("li", "farma-item");
      item.append(
        plantPicture(ctx.crops, offer.plant, 4),
        el("span", "farma-item-name", offer.name),
        el(
          "span",
          "farma-price",
          offer.kind === "upgrade" ? costText(offer) : offer.owned ? "Masz" : dziupaki(offer.price),
        ),
      );
      if (offer.kind === "upgrade") {
        item.append(
          button(
            "Zamów",
            () => {
              if (say(buy(state, shopId, offer.key), "Zamówione — gotowe jutro rano!")) store(shopId);
            },
            { disabled: offer.pending || offer.max, data: { buy: offer.key } },
          ),
        );
      } else if (offer.kind === "decor") {
        item.append(
          button(
            offer.owned ? "Ustaw" : "Kup",
            () => {
              if (offer.owned) say(setDecor(state, offer.key), `${offer.name} w domu!`);
              else say(buy(state, shopId, offer.key), `${offer.name} w domu!`);
              store(shopId);
            },
            { data: { buy: offer.key } },
          ),
        );
      } else {
        item.append(
          button("Kup", () => say(buy(state, shopId, offer.key, 1)) && store(shopId), { data: { buy: offer.key } }),
          button("×5", () => say(buy(state, shopId, offer.key, 5)) && store(shopId), { data: { buy5: offer.key } }),
        );
      }
      list.append(finishRow(item));
    }
    content.append(list);
    return show({ title: shop.name, content, className: "is-shop", actions: [back] });
  }

  function sellList(place) {
    const state = ctx.state();
    const list = el("ul", "farma-items");
    const keys = Object.keys(state.bag)
      .filter((key) => sellPrice(state, key, place) > 0)
      .sort();
    if (!keys.length) list.append(el("li", "farma-empty", "Nie masz nic, co tu kupią."));
    for (const key of keys) {
      const info = itemInfo(key);
      const item = el("li", "farma-item");
      const hit = place === "targ" && state.market.hit === info.id;
      item.append(
        plantPicture(ctx.crops, info.plant?.id, 4),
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

  function market() {
    const state = ctx.state();
    const content = el("div", "farma-shop");
    const hit = plantById(state.market.hit);
    content.append(
      el("p", "farma-npc", `Henio: „${hit ? `Hit dnia: ${hit.name} — o połowę drożej!` : SHOPS.targ.greetings[0]}”`),
    );
    content.append(el("p", "farma-note", `Masz: ${dziupaki(state.money)}`), sellList("targ"));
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

  function florist() {
    const state = ctx.state();
    const content = el("div", "farma-shop");
    content.append(el("p", "farma-npc", `Flora: „${SHOPS.kwiaciarnia.greetings[state.day % 2]}”`));
    content.append(el("h3", "", "Kupię od Ciebie"), sellList("kwiaciarnia"));
    content.append(el("h3", "", "Sadzonki do domu"));
    const offers = shopOffers(state, "kwiaciarnia");
    const list = el("ul", "farma-items");
    for (const offer of offers) {
      const item = el("li", "farma-item");
      item.append(
        plantPicture(ctx.crops, offer.plant, 4),
        el("span", "farma-item-name", offer.name),
        el("span", "farma-price", dziupaki(offer.price)),
      );
      item.append(
        button("Kup", () => say(buy(state, "kwiaciarnia", offer.key, 1)) && florist(), { data: { buy: offer.key } }),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return show({ title: SHOPS.kwiaciarnia.name, content, className: "is-shop", actions: [back] });
  }

  function board() {
    const state = ctx.state();
    const content = el("div", "farma-board");
    const list = el("ul", "farma-items");
    if (!state.town.orders.length)
      list.append(el("li", "farma-empty", "Na razie brak zamówień — nowe pojawiają się rano."));
    for (const order of state.town.orders) {
      const entry = plantById(order.item.split(":")[1]);
      const item = el("li", "farma-item");
      item.append(
        plantPicture(ctx.crops, entry?.id, 4),
        el(
          "span",
          "farma-item-name",
          `${order.name} prosi o ${order.count} × ${entry?.name || order.item} (${order.reason})`,
        ),
        el("span", "farma-price", `${dziupaki(order.reward)} + ${"❤️".repeat(order.hearts)}`),
        button(
          "Oddaj",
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
            board();
          },
          { data: { order: order.id } },
        ),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return show({ title: SHOPS.tablica.name, content, className: "is-shop", actions: [back] });
  }

  // ---------- Opis kafelka (przytrzymanie) ----------

  function info(areaId, index) {
    const state = ctx.state();
    const text = tileInfo(state, areaId, index);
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
    if (tile?.obj) {
      actions.unshift({
        label: "Zabierz",
        onClick: (done) => {
          const result = pickUp(state, areaId, index);
          ctx.toast(result.ok ? `${itemInfo(result.key).name} w plecaku.` : reasonText(result.reason));
          done();
        },
      });
    }
    return show({
      title: AREAS[areaId]?.name || "Kafelek",
      content: el("p", "farma-info", text),
      className: "is-info",
      actions,
    });
  }

  return {
    morning,
    sleep,
    bag,
    forecast,
    map,
    house,
    greenhouse,
    town,
    store,
    market,
    florist,
    board,
    info,
    close,
    isOpen: () => Boolean(open),
    act: (areaId, index, options) => autoAct(ctx.state(), areaId, index, options),
  };
}
