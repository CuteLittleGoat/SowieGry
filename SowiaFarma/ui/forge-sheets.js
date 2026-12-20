// Sowia Farma — arkusze Kuźni Kozy Bogny i gabloty na skamieniałości (Analiza 9, rozdz. 7.2 i 7.4; etap K6). Kuźnia:
// powitanie Bogny, Dziupaki, ruda i kryształy (plecak + skrzynia w domu), a pod spodem grupy — Kilof (następny poziom z
// opisem), Herbatka z rumianku (×1 / ×5 do Skrzyni górniczej), Bronie na wyprawę za Dziupaki (punkt 6.13 — paczki użyć,
// po jednej broni dla każdej klasy; przed pierwszą wykutą bronią — sama notka), rzeczy Wojowniczki, Czarodziejki i
// Poszukiwaczki (broń, druga ręka, strój — od najtańszej) i amulety dla każdej klasy. Każdy wiersz: ikona, nazwa, co
// daje, koszt z tym, ile Sówka ma rudy („masz 3”), przycisk „Wykuj” („Masz” — już w Skrzyni górniczej). Gablota: osiem
// dołków w kolejności kolekcji — znaleziona skamieniałość z nazwą, brakująca — „???”. Okna jak reszta Farmy
// (`sheets.show`), czynności przez czyste funkcje z sim/forge.js.
import { dziupaki, plural, reasonText, usesText } from "../config.js";
import { itemInfo } from "../data/items.js";
import { EFFECT_TEXTS, FOSSILS, FOSSIL_IDS, GEAR, PICK_TEXTS, onlyFor } from "../data/mine.js";
import { SHOPS } from "../data/npcs.js";
import {
  FORGE_GROUPS,
  TEA,
  buyPack,
  buyTea,
  forgeGear,
  forgeIron,
  forgeOffers,
  forgePick,
  forgePots,
  oreCount,
} from "../sim/forge.js";
import { iconRatio } from "./icons.js";
import { button, el, finishRow, perkNote, picture, strikeFull } from "./sheets.js";

const PIC_PX = 40;

// Rudy i kryształy z kopalni — wiersz „Ruda i kryształy” na górze arkusza Kuźni (tylko te, które Sówka ma).
export const FORGE_ORES = Object.freeze([
  "ruda:miedz",
  "ruda:srebro",
  "ruda:zloto",
  "ruda:teczowa",
  "krysztal:rozowy",
  "krysztal:blekitny",
  "krysztal:kozi",
  "krysztal:ksiezycowy",
]);

// Etap 4 (PR5): żelazka do Pralni — rysunek (`sprzet:<id>`, render/art/laundry.js) i opis według poziomu
// `state.levels.zelazko` (IRONS w data/laundry.js).
const IRON_PICS = Object.freeze(["zelazko", "zelazko-parowe", "magiel"]);
const IRON_TEXTS = Object.freeze([
  "2 przejścia żelazkiem po każdym zagnieceniu",
  "1 przejście po każdym zagnieceniu zamiast 2 · w pralni od razu",
  "prasuje sam, bez przeciągania żelazka · w pralni od razu",
]);

// Ułamek jako procent („25%”).
const percent = (value) => `${Math.round(value * 100)}%`;

/** Co daje rzecz kopalni — krótko, do wiersza Kuźni („obrażenia 2 · zasięg 1”). */
export function gearEffect(id) {
  const gear = GEAR[id];
  if (!gear) return "";
  const parts = [];
  if (gear.power) parts.push(`obrażenia ${gear.power}`);
  if (gear.slot === "bron") parts.push(`zasięg ${gear.range}`);
  if (gear.pull) parts.push(`przyciąga łupy z ${gear.pull}`);
  if (gear.block) parts.push(`zatrzymuje ${percent(gear.block)} ran z przodu`);
  if (gear.hearts) parts.push(`+${gear.hearts} ${plural(gear.hearts, ["serduszko", "serduszka", "serduszek"])}`);
  if (gear.cooldown) parts.push(`umiejętność wraca o ${percent(gear.cooldown)} szybciej`);
  if (gear.loot) parts.push(`łupy +${percent(gear.loot)}`);
  if (gear.light) parts.push(`widać o ${gear.light} kratki dalej`);
  if (gear.stars) parts.push(`Gwiezdny deszcz: +${gear.stars} gwiazdka`);
  if (gear.compass) parts.push("strzałka do drabiny");
  if (gear.noSleep) parts.push("Sówka nie zasypia");
  if (gear.speed) parts.push(`lot szybszy o ${percent(gear.speed)}`);
  if (gear.goat) parts.push("kózka ma +1 serduszko");
  if (gear.damage) parts.push(`+${gear.damage} do obrażeń`);
  // Bronie za Dziupaki (punkt 6.13): siła względem najlepszej broni z Kuźni i drugie trafienie.
  if (gear.uses) {
    parts.unshift(`o ${percent(gear.strength - 1)} mocniejsza od najlepszej broni z Kuźni`);
    if (EFFECT_TEXTS[gear.effect]) parts.push(EFFECT_TEXTS[gear.effect]);
  }
  return parts.join(" · ");
}

/** Koszt w Kuźni jako tekst: „300 Dziupaków + 5 × Ruda miedzi (masz 3)”. */
export function forgeCostText(state, cost) {
  const parts = [dziupaki(cost.money || 0)];
  for (const [key, need] of Object.entries(cost.ore || {}))
    parts.push(`${need} × ${itemInfo(key).name} (masz ${oreCount(state, key)})`);
  return parts.join(" + ");
}

/** Brakujące rzeczy z wyniku `forgeCheck` jako tekst: „2 × Ruda miedzi, 1 × Kozi kryształ”. */
const missingText = (missing = []) =>
  missing.map(({ key, need, have }) => `${need - have} × ${itemInfo(key).name}`).join(", ");

/**
 * `ctx`: { sheets (okno — `sheets.show`), state(), items (ikony — render/items.js), toast(text), play(name),
 * refresh() (HUD i zapis), recipeShop(place, { reopen }) — lista przepisów do kuchni (etap 4, KU3) }.
 */
export function createForgeSheets(ctx) {
  const px = () => PIC_PX * iconRatio();
  const gearPic = (id) => picture(ctx.items.gearCanvas(id, px()));
  const itemPic = (key) => picture(ctx.items.canvasFor(key, px()));
  const pickPic = (level) => picture(ctx.items.toolCanvas("kilof", level, null, px()));
  // Otwarty arkusz Kuźni — po wykuciu arkusz rysuje się od nowa w tym samym miejscu listy (bez skoku na górę).
  let shown = null;

  /** Wynik kucia: dźwięk i komunikat; brak rudy — co dokładnie brakuje. → czy się udało. */
  function settle(result, okText) {
    if (result.ok) {
      ctx.toast(okText);
      ctx.play("zakup");
    } else if (result.reason === "brak-rudy" && result.missing?.length)
      ctx.toast(`Brakuje: ${missingText(result.missing)}. Wykopiesz je w kopalni.`);
    else ctx.toast(reasonText(result.reason));
    ctx.refresh();
    return result.ok;
  }

  /**
   * Wiersz oferty: ikona, nazwa, opis, koszt (brakuje — na czerwono; `full` — Dziupaki bez zniżki Bogny, przekreślone
   * przed kosztem; `prefix` — tekst przed nimi, np. „Teraz: Stary kilof.”), przyciski.
   */
  function row(list, { id, pic, name, effect, cost, short, buttons, full = 0, prefix = "" }) {
    const item = el("li", "farma-item");
    item.dataset.forgeItem = id;
    const costNode = strikeFull(el("span", `farma-price farma-forge-cost${short ? " is-short" : ""}`, cost), full);
    if (prefix) costNode.prepend(prefix);
    item.append(
      pic,
      el("span", "farma-item-name", name),
      el("span", "farma-price farma-forge-effect", effect),
      costNode,
    );
    item.append(...buttons);
    list.append(finishRow(item));
  }

  // Nagłówek grupy na liście Kuźni (`data-forge-group`).
  function heading(list, id, text) {
    const node = el("li", "farma-shop-group", text);
    node.dataset.forgeGroup = id;
    list.append(node);
  }

  /** Arkusz Kuźni Kozy Bogny; `keep` — po wykuciu: to samo przewinięcie listy co przed chwilą. */
  function forge(keep = false) {
    const top = keep && shown?.body?.isConnected ? shown.body.scrollTop : 0;
    const state = ctx.state();
    const shop = SHOPS.kuznia;
    const offers = forgeOffers(state);
    const content = el("div", "farma-shop farma-forge");
    content.append(
      el("p", "farma-npc", `${shop.npc}: „${shop.greetings[state.day % shop.greetings.length] || shop.text}”`),
      el("p", "farma-note", `Masz: ${dziupaki(state.money)}`),
    );
    // Etap 3 (P4a): zniżka Bogny po liście za 4 kwiatki przyjaźni (10% mniej Dziupaków, ruda bez zmian).
    const perk = perkNote(state, "kuznia");
    if (perk) content.append(perk);
    const owned = FORGE_ORES.filter((key) => oreCount(state, key) > 0);
    const ores = el(
      "p",
      "farma-note farma-forge-ores",
      owned.length
        ? `Ruda i kryształy (plecak i skrzynia): ${owned.map((key) => `${itemInfo(key).name} ${oreCount(state, key)}`).join(" · ")}`
        : "Nie masz jeszcze rudy ani kryształów — wykopiesz je w kopalni.",
    );
    ores.dataset.forgeOres = String(owned.length);
    content.append(
      ores,
      el(
        "p",
        "farma-note",
        "Bogna bierze rudę z plecaka i ze skrzyni w domu. Wykute rzeczy czekają w Skrzyni górniczej.",
      ),
    );
    const list = el("ul", "farma-items");

    // Kilof: następny poziom (albo „najwyższy”).
    heading(list, "kilof", "Kilof");
    const pick = offers.pick;
    const next = pick.next;
    row(list, {
      id: "kilof",
      pic: pickPic(next ? next.level : pick.level),
      name: next ? next.name : pick.name,
      effect: next ? PICK_TEXTS[next.level] : `Masz najlepszy kilof. ${PICK_TEXTS[pick.level]}`,
      prefix: next ? `Teraz: ${pick.name}. ` : "",
      cost: next ? forgeCostText(state, next.cost) : "Najwyższy poziom",
      full: next?.cost.full || 0,
      short: Boolean(next && !next.check.ok),
      buttons: [
        button(
          next ? "Wykuj" : "Masz",
          () => {
            if (
              settle(
                forgePick(ctx.state()),
                `${next.name} gotowy! Rozbije twardsze kamienie już na następnej wyprawie.`,
              )
            )
              forge(true);
          },
          { disabled: !next, data: { forgeBuy: "kilof" } },
        ),
      ],
    });

    // Herbatka z rumianku (pas mikstur) — za same Dziupaki.
    heading(list, "herbatka", "Na wyprawę");
    const tea = (count) => {
      if (settle(buyTea(ctx.state(), count), `Herbatka z rumianku × ${count} — w Skrzyni górniczej.`)) forge(true);
    };
    row(list, {
      id: TEA,
      pic: gearPic(TEA),
      name: "Herbatka z rumianku",
      effect: "leczy 1 serduszko · na pas mikstur",
      cost: `${dziupaki(offers.tea.price)}${offers.tea.have ? ` · w Skrzyni górniczej: ${offers.tea.have}` : ""}`,
      full: offers.tea.full || 0,
      short: state.money < offers.tea.price,
      buttons: [
        button("Kup", () => tea(1), { data: { forgeTea: "1" } }),
        button("×5", () => tea(5), { data: { forgeTea: "5" } }),
      ],
    });

    // Punkt 6.13: bronie na wyprawę za Dziupaki — paczki użyć (dokupienie dolicza; przed pierwszą wykutą bronią —
    // notka, co trzeba zrobić).
    heading(list, "bronie-wyprawa", "Bronie na wyprawę");
    if (!offers.packs.open) {
      const note = el("li", "farma-note farma-forge-packs-note", reasonText("bronie-zamkniete"));
      note.dataset.forgePacks = "zamkniete";
      list.append(note);
    } else
      for (const pack of offers.packs.list) {
        const gear = GEAR[pack.id];
        const buy = () => {
          const result = buyPack(ctx.state(), pack.id);
          if (settle(result, `${gear.name}: ${usesText(result.left)} — broń czeka w Skrzyni górniczej.`)) forge(true);
        };
        row(list, {
          id: pack.id,
          pic: gearPic(pack.id),
          name: gear.name,
          effect: `${onlyFor(pack.id)} · ${gearEffect(pack.id)} · „${gear.joke}”`,
          cost: pack.locked
            ? reasonText("klasa-w-butiku")
            : `${dziupaki(pack.cost.money)} · ${usesText(pack.count)}${pack.left ? ` · masz ${usesText(pack.left)}${pack.full ? " (pełny zapas)" : ""}` : ""}`,
          full: pack.locked ? 0 : pack.cost.full || 0,
          short: !pack.locked && !pack.money,
          buttons: [
            button(pack.left ? "Dokup" : "Kup", buy, {
              disabled: pack.locked || pack.full,
              data: { forgePack: pack.id },
            }),
          ],
        });
      }

    // Etap 4 (KU3): miedziane garnki do Kuchni — jakość dania zaokrąglana w górę.
    if (offers.pots) {
      heading(list, "kuchnia", "Do kuchni");
      const pots = offers.pots;
      row(list, {
        id: "garnki",
        pic: itemPic("sprzet:garnki"),
        name: "Miedziane garnki",
        effect: "jakość dania zaokrąglana w górę · wiszą nad kuchenką",
        cost: pots.owned ? "Masz — wiszą w Kuchni" : forgeCostText(state, pots.cost),
        full: pots.owned ? 0 : pots.cost.full || 0,
        short: Boolean(pots.check && !pots.check.ok),
        buttons: [
          button(
            pots.owned ? "Masz" : "Wykuj",
            () => {
              if (settle(forgePots(ctx.state()), "Miedziane garnki wiszą już nad kuchenką!")) forge(true);
            },
            { disabled: pots.owned, data: { forgeBuy: "garnki" } },
          ),
        ],
      });
    }

    // Etap 4 (PR5): żelazko parowe, potem magiel do Pralni pod Bąbelkiem.
    if (offers.iron) {
      heading(list, "pralnia", "Do pralni");
      const iron = offers.iron;
      const after = iron.next;
      row(list, {
        id: "zelazko",
        pic: itemPic(`sprzet:${after ? IRON_PICS[after.level] : IRON_PICS[iron.level]}`),
        name: after ? after.name : iron.name,
        effect: after ? IRON_TEXTS[after.level] : `Masz najlepszy. ${IRON_TEXTS[iron.level]}`,
        prefix: after ? `Teraz: ${iron.name}. ` : "",
        cost: after ? forgeCostText(state, after.cost) : "Najwyższy poziom",
        full: after?.cost.full || 0,
        short: Boolean(after && !after.check.ok),
        buttons: [
          button(
            after ? "Wykuj" : "Masz",
            () => {
              if (settle(forgeIron(ctx.state()), `${after.name} czeka już w Pralni pod Bąbelkiem!`)) forge(true);
            },
            { disabled: !after, data: { forgeBuy: "zelazko" } },
          ),
        ],
      });
    }

    // Rzeczy klas i amulety.
    for (const group of FORGE_GROUPS) {
      heading(list, group.id, group.name);
      for (const offer of offers.gear.filter((entry) => entry.group === group.id)) {
        const shared = GEAR[offer.id].classes.length > 1 && group.id !== "amulet" ? ` · ${onlyFor(offer.id)}` : "";
        row(list, {
          id: offer.id,
          pic: gearPic(offer.id),
          name: GEAR[offer.id].name,
          effect: `${gearEffect(offer.id)}${shared}`,
          cost: offer.owned ? "Masz — w Skrzyni górniczej" : forgeCostText(state, offer.cost),
          full: offer.owned ? 0 : offer.cost.full || 0,
          short: Boolean(offer.check && !offer.check.ok),
          buttons: [
            button(
              offer.owned ? "Masz" : "Wykuj",
              () => {
                if (settle(forgeGear(ctx.state(), offer.id), `${GEAR[offer.id].name} — czeka w Skrzyni górniczej!`))
                  forge(true);
              },
              { disabled: offer.owned, data: { forgeBuy: offer.id } },
            ),
          ],
        });
      }
    }
    content.append(list);
    // Etap 4 (KU3): dania górnicze — przepisy u Bogny (ui/kitchen.js).
    const recipes = ctx.recipeShop?.("kuznia", { reopen: () => forge(true) });
    if (recipes) content.append(recipes);
    shown = ctx.sheets.show({
      title: shop.name,
      content,
      className: "is-shop is-forge",
      actions: [{ label: "Wróć na ulicę", onClick: (done) => done() }],
    });
    if (top && shown?.body) shown.body.scrollTop = top;
    return shown;
  }

  /** Arkusz „Gablota”: kolekcja skamieniałości z kopalni (osiem miejsc, brakujące — „???”). */
  function showcase() {
    const state = ctx.state();
    const found = new Set(state.fossils || []);
    const content = el("div", "farma-showcase");
    content.append(
      el(
        "p",
        "farma-note",
        `Zebrane: ${FOSSIL_IDS.filter((id) => found.has(id)).length} z ${FOSSIL_IDS.length}. Skamieniałości trafiają się rzadko w zwykłych kamieniach (bursztynowe — w Bursztynowej strefie) i w skrzyniach bossów.`,
      ),
    );
    const list = el("ul", "farma-items");
    for (const id of FOSSIL_IDS) {
      const has = found.has(id);
      const item = el("li", `farma-item${has ? "" : " is-locked"}`);
      item.dataset.fossil = id;
      item.dataset.found = has ? "1" : "0";
      item.append(
        has ? itemPic(`skamienialosc:${id}`) : picture(null),
        el("span", "farma-item-name", has ? FOSSILS[id].name : "???"),
        el("span", "farma-price", has ? (FOSSILS[id].amber ? "w bursztynie" : "w kamieniu") : "jeszcze nie znaleziona"),
      );
      list.append(finishRow(item));
    }
    content.append(list);
    return ctx.sheets.show({
      title: "Gablota",
      content,
      className: "is-showcase",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
  }

  return { forge, showcase };
}
