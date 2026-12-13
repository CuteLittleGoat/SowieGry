// Sowia Farma — okno „Powiększ” (Analiza 12, etapy R1–R2): tabliczka między ogrodem a polem (pole i ogród), tabliczka
// w szklarni przy drzwiach (tylko szklarnia) i przycisk „Zadanie” w Stolarni Puchacza. Dla każdego miejsca: rozmiar
// teraz i po rozbudowie, koszt, „Zamów u Bartka”, a przed poziomem z zadaniem (pole 16 × 10 i 18 × 10, szklarnia
// 10 × 10 i 12 × 10 — data/upgrades.js, EXPANSION_QUESTS) — karta zadania Bartka z listą rzeczy:
// oddane / potrzebne, ile Sówka ma (plecak i skrzynia) i „Oddaj”. Czynności — czyste funkcje z sim/expansion.js
// i sim/economy.js; okno — `sheets.show` (jedno naraz, jak reszta Farmy).
import { dziupaki, plural, reasonText } from "../config.js";
import { FRIENDS } from "../data/friends.js";
import { itemInfo } from "../data/items.js";
import { UPGRADES, maxLevel } from "../data/upgrades.js";
import { buy, nextUpgrade, upgradeName } from "../sim/economy.js";
import { giveToQuest, questProgress } from "../sim/expansion.js";
import { checkIcon } from "./friend-icons.js";
import { iconRatio } from "./icons.js";
import { button, el, finishRow, picture, svgSpan } from "./sheets.js";
import { greenhouseIcon, hammerIcon, sproutIcon, wheatIcon } from "./svg-icons.js";

const PIC_PX = 40;

// Miejsca w oknie (kolejno): pole i ogród kwiatowy (tabliczka przy polu) oraz szklarnia (tabliczka w szklarni).
export const EXPAND_PLACES = Object.freeze([
  Object.freeze({
    id: "pole",
    label: "Pole",
    unit: ["grządka", "grządki", "grządek"],
    top: "Największe pole w Sowiogrodzie!",
  }),
  Object.freeze({
    id: "ogrod",
    label: "Ogród kwiatowy",
    unit: ["miejsce", "miejsca", "miejsc"],
    top: "Największy ogród w Sowiogrodzie!",
  }),
  Object.freeze({
    id: "szklarnia",
    label: "Szklarnia",
    unit: ["miejsce", "miejsca", "miejsc"],
    top: "Największa szklarnia w Sowiogrodzie!",
  }),
]);

// Tabliczka przy polu (bez `only`) — pole i ogród.
const FARM_PLACES = Object.freeze(["pole", "ogrod"]);
const PLACE_ICONS = Object.freeze({ pole: wheatIcon, ogrod: sproutIcon, szklarnia: greenhouseIcon });
// „Puchacz Bartek ze Stolarni powiększa …” (biernik).
const WHAT = Object.freeze({ pole: "pole", ogrod: "ogród", szklarnia: "szklarnię" });

/** „14 × 10 — 140 grządek” dla poziomu `level` miejsca `place` (szklarnia na poziomie 0 — „w ruinie”). */
export function sizeText(place, level) {
  const sizes = UPGRADES[place.id].sizes;
  const [w, h] = sizes[Math.min(level, sizes.length - 1)];
  if (!w) return "w ruinie";
  return `${w} × ${h} — ${w * h} ${plural(w * h, place.unit)}`;
}

/** Plony z kosztu jako tekst („100 dowolnych warzyw”) — jak w Stolarni. */
function costText(cost) {
  const names = { warzywo: "warzyw", kwiat: "kwiatów", owoc: "owoców", egzotyczna: "roślin szklarniowych" };
  return [
    dziupaki(cost.money || 0),
    ...Object.entries(cost.items || {}).map(([key, count]) => `${count} × ${itemInfo(key).name}`),
    ...Object.entries(cost.anyCategory || {}).map(([category, count]) => `${count} dowolnych ${names[category]}`),
  ].join(" + ");
}

/**
 * `ctx`: { sheets (okno — `sheets.show`), state(), items (ikony — render/items.js), toast(text), play(name),
 * refresh() (HUD i zapis) }.
 */
export function createExpansionSheets(ctx) {
  const px = () => PIC_PX * iconRatio();
  const itemPic = (key) => picture(ctx.items.canvasFor(key, px()));
  // Otwarte okno — po „Oddaj” i „Zamów” rysuje się od nowa w tym samym miejscu listy (bez skoku na górę).
  let shown = null;

  /** Karta zadania przed poziomem `level` ulepszenia `id` (oddawanie po trochu; po „Oddaj” okno rysuje się od nowa). */
  function questCard(state, id, level, again) {
    const progress = questProgress(state, id, level);
    const { quest } = progress;
    const card = el("section", "farma-quest");
    card.dataset.quest = progress.key;
    card.dataset.done = progress.done ? "1" : "0";
    const title = el("h3", "farma-letter-title");
    title.append(svgSpan(hammerIcon()), el("span", "", `Zadanie: ${quest.title}`));
    const giver = FRIENDS[quest.giver];
    card.append(title, el("p", "farma-npc", `${giver?.short || quest.giver}: „${quest.text}”`));
    const list = el("ul", "farma-items");
    for (const need of progress.needs) {
      const item = el("li", "farma-item");
      item.dataset.questNeed = need.key;
      const status = need.left
        ? `Oddane ${need.given} / ${need.need} · masz ${need.have}`
        : `Oddane ${need.need} / ${need.need}`;
      const price = el("span", "farma-price", status);
      if (!need.left) price.prepend(svgSpan(checkIcon()), " ");
      item.append(itemPic(need.key), el("span", "farma-item-name", itemInfo(need.key).name), price);
      const count = Math.min(need.left, need.have);
      item.append(
        button(
          need.left ? (count ? `Oddaj ${count}` : "Oddaj") : "Jest",
          () => {
            const result = giveToQuest(ctx.state(), id, level, need.key);
            if (result.ok) {
              ctx.play("zakup");
              ctx.toast(
                result.done
                  ? `${giver?.short || "Bartek"} ma już wszystko! Teraz zamów rozbudowę.`
                  : `Oddane: ${result.count} × ${itemInfo(need.key).name}.`,
              );
            } else ctx.toast(reasonText(result.reason));
            ctx.refresh();
            again();
          },
          { disabled: !count, data: { questGive: need.key } },
        ),
      );
      list.append(finishRow(item));
    }
    card.append(list);
    card.append(
      el(
        "p",
        "farma-note",
        progress.done
          ? "Zadanie zrobione — Bartek ma wszystko, czego potrzebował."
          : "Rzeczy możesz oddawać po trochu — Bartek pamięta, ile już dostał. Bierze je z plecaka i ze skrzyni w domu.",
      ),
    );
    return card;
  }

  /** Sekcja miejsca (pole albo ogród): rozmiar, następny poziom, zadanie i zamówienie. */
  function placeSection(state, place, again) {
    const section = el("section", "farma-expand-place");
    section.dataset.expand = place.id;
    const level = state.levels[place.id] || 0;
    const heading = el("h3", "farma-letter-title");
    heading.append(svgSpan(PLACE_ICONS[place.id]()), el("span", "", `${place.label}: ${sizeText(place, level)}`));
    section.append(heading);
    const pending = state.pending.find((entry) => entry.id === place.id);
    if (pending) {
      section.append(
        el("p", "farma-note", `Bartek już buduje: ${upgradeName(place.id, pending.level)} — gotowe jutro rano.`),
      );
      return section;
    }
    if (level >= maxLevel(place.id)) {
      const top = el("p", "farma-note farma-expand-top");
      top.append(svgSpan(checkIcon()), " ", place.top);
      section.append(top);
      return section;
    }
    const next = nextUpgrade(state, place.id);
    section.append(el("p", "farma-note", `Po rozbudowie: ${sizeText(place, next.level)}.`));
    const progress = questProgress(state, place.id, next.level);
    if (progress) section.append(questCard(state, place.id, next.level, again));
    const ready = !progress || progress.done;
    const row = el("div", "farma-expand-order");
    row.append(el("span", "farma-price", `Koszt: ${costText(next.cost)}`));
    row.append(
      button(
        "Zamów u Bartka",
        () => {
          const result = buy(ctx.state(), "stolarnia", `ulepszenie:${place.id}`);
          if (result.ok) {
            ctx.play("zakup");
            ctx.toast(`Zamówione: ${upgradeName(place.id, result.level)} — gotowe jutro rano!`);
          } else ctx.toast(reasonText(result.reason));
          ctx.refresh();
          again();
        },
        { primary: ready, disabled: !ready, data: { expandOrder: place.id } },
      ),
    );
    section.append(row);
    if (!ready) section.append(el("p", "farma-note", "Najpierw zadanie — potem Bartek przyjmie zamówienie."));
    return section;
  }

  /**
   * Okno „Powiększ”. `only` — jedno miejsce (z przycisku „Zadanie” w Stolarni); `onBack` — przycisk „Wróć” zamiast
   * „Zamknij” (np. z powrotem do Stolarni).
   */
  function open({ only = null, onBack = null, keep = false } = {}) {
    const top = keep && shown?.body?.isConnected ? shown.body.scrollTop : 0;
    const state = ctx.state();
    const content = el("div", "farma-expand");
    content.append(
      el(
        "p",
        "farma-note",
        `Puchacz Bartek ze Stolarni powiększa ${only ? WHAT[only] : "pole i ogród"}. Zamówiona rozbudowa jest gotowa następnego ranka.`,
      ),
    );
    const again = () => open({ only, onBack, keep: true });
    const ids = only ? [only] : FARM_PLACES;
    for (const place of EXPAND_PLACES) if (ids.includes(place.id)) content.append(placeSection(state, place, again));
    shown = ctx.sheets.show({
      title: "Powiększ",
      content,
      className: "is-shop is-expand",
      actions: [
        onBack
          ? { label: "Wróć", onClick: (done) => (done(), onBack()) }
          : { label: "Zamknij", onClick: (done) => done() },
      ],
    });
    if (top && shown?.body) shown.body.scrollTop = top;
    return shown;
  }

  return { open };
}
