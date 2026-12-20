// Sowia Farma — arkusz Zagrody (etap 4, Z2; Analiza 11, rozdz. 4 i 8). Stuknięcie tabliczki przy płotku Zagrody:
// przed budową — „Tu będzie zagroda” (co tu stanie, co trzeba i gdzie to zamówić); po budowie — co daje poziom
// Zagrody (korytko, ciepła wiata), lista roślinek-zwierzątek (ile dni do składnika, czy śpi, czy pogłaskana dziś,
// szanse na lepszy składnik), wolne miejsca z podpowiedzią, gdzie kupić sadzonki, i „Pogłaszcz wszystkie” — pogłaskanie
// wszystkich roślinek w Zagrodzie naraz (Sówka stoi przy płotku — to czynność na miejscu, nie menu z daleka).
// Kaczeńczyk rośnie w akwarium-stawie w szklarni — tam głaszcze się go stuknięciem.
import { PEN, plural, seasonOf } from "../config.js";
import { itemInfo } from "../data/items.js";
import { plantById } from "../data/plants.js";
import { isReady, isSleeping, petAll, qualityChances, unpetted } from "../sim/actions.js";
import { tilesOf } from "../sim/areas.js";
import { upgradeCost, upgradeName } from "../sim/economy.js";
import { iconRatio } from "./icons.js";
import { el, finishRow, picture } from "./sheets.js";

const PIC_PX = 40;
const CATEGORY_NAMES = Object.freeze({
  warzywo: "warzyw",
  kwiat: "kwiatów",
  owoc: "owoców",
  egzotyczna: "roślin szklarniowych",
});

/** Koszt rozbudowy jako tekst: „5000 Dziupaków + 20 dowolnych warzyw”. */
export function penCostText(cost, money) {
  return [
    money(cost.money || 0),
    ...Object.entries(cost.items || {}).map(([key, count]) => `${count} × ${itemInfo(key).name}`),
    ...Object.entries(cost.anyCategory || {}).map(
      ([category, count]) => `${count} dowolnych ${CATEGORY_NAMES[category] || category}`,
    ),
  ].join(" + ");
}

// Ułamek jako procent („25%”).
const percent = (value) => `${Math.round(value * 100)}%`;

/**
 * Stan roślinki w Zagrodzie (jedna linijka): gotowa, śpi zimą, ile dni do składnika; pogłaskana dziś albo czeka;
 * szanse na ★★ i ★★★ przy obecnej opiece. → { status, pet, chances }.
 */
export function penTileText(state, areaId, tile) {
  const entry = plantById(tile.plant);
  const product = itemInfo(`plon:${tile.plant}`).name;
  let status;
  if (isReady(tile)) status = `${product} gotowe do zbioru!`;
  else if (isSleeping(state, areaId, tile)) status = "Śpi — zimą rośnie tylko pod ciepłą wiatą.";
  else {
    const left = Math.max(1, entry.days - (tile.age || 0));
    const when = left === 1 ? "jutro" : `za ${left} ${plural(left, ["dzień", "dni", "dni"])}`;
    status = (tile.wet || 0) > 0 ? `${product} ${when}.` : `${product} ${when} — podlej!`;
  }
  const pet = tile.pet === state.day ? "Pogłaskana dziś." : "Czeka na pogłaskanie.";
  const { silver, gold } = qualityChances(state, areaId, tile);
  return { status, pet, chances: `Szansa na ★★: ${percent(silver)} · ★★★: ${percent(gold)}` };
}

/**
 * `ctx`: { sheets (okno — `sheets.show`), state(), items (ikony — render/items.js), toast(text), play(name, options),
 * refresh() (HUD i zapis), money(n) (kwota z ikoną słowną — `dziupaki`), onPetAll(tiles) — cząsteczki i dźwięk nad
 * pogłaskanymi roślinkami ([{ areaId, index }]) }.
 */
export function createPenSheets(ctx) {
  const pic = (key) => picture(key ? ctx.items.canvasFor(key, PIC_PX * iconRatio()) : null);
  const close = { label: "Zamknij", onClick: (done) => done() };

  /** Przed budową: „Tu będzie zagroda”. */
  function plan(state) {
    const content = el("div", "farma-info-box farma-pen");
    content.dataset.pen = "plan";
    content.append(
      el(
        "p",
        "farma-info",
        "Tu Puchacz Bartek postawi Zagrodę — z płotkiem i miejscami na roślinki-zwierzątka: Mlecz-krówkę (mleko), " +
          "Kurkowy krzaczek (jajka), Boczkowiec (boczek) i Wełniankę-owieczkę (serek owczy, czasem kłębek wełny). " +
          "Składniki z Zagrody przydadzą się w kuchni.",
      ),
    );
    const pending = state.pending.some((entry) => entry.id === "zagroda");
    let need;
    if (pending) need = "Bartek już buduje — Zagroda będzie gotowa jutro rano.";
    else if ((state.levels.dom || 0) < 2)
      need = "Najpierw potrzebna Kuchnia w domu — to trzecia rozbudowa domu w Stolarni Bartka.";
    else
      need = `Zamówisz ją w Stolarni Bartka w Sowiogrodzie: ${penCostText(upgradeCost(state, "zagroda", 1), ctx.money)}.`;
    content.append(el("p", "farma-note", need));
    return ctx.sheets.show({ title: "Tu będzie zagroda", content, className: "is-info", actions: [close] });
  }

  // Arkusz Zagrody: przed budową — plan; potem jak dbać o roślinki-zwierzątka, budowa w Stolarni, lista miejsc.
  function open() {
    const state = ctx.state();
    const level = Number(state.levels.zagroda) || 0;
    if (level < 1) return plan(state);
    const content = el("div", "farma-shop farma-pen");
    content.dataset.pen = String(level);
    const notes = [];
    if (level >= 2) notes.push("Korytko podlewa roślinki co rano.");
    else notes.push("Podlewaj roślinki konewką — deszcz też je podleje.");
    if (level >= 3) notes.push("Pod ciepłą wiatą roślinki rosną także zimą.");
    else if (seasonOf(state.day) === "zima")
      notes.push("Zima: roślinki śpią — obudzą się wiosną (pod ciepłą wiatą rosłyby dalej).");
    notes.push(
      `Stuknij roślinkę raz dziennie (bez narzędzia w ręku), żeby ją pogłaskać — pogłaskana częściej daje lepszy ` +
        `składnik (do ★★ ${percent(PEN.base.silver + PEN.pet.silver)}, ★★★ ${percent(PEN.base.gold + PEN.pet.gold)}).`,
    );
    content.append(el("p", "farma-note", notes.join(" ")));
    const pending = state.pending.find((entry) => entry.id === "zagroda");
    if (pending)
      content.append(
        el("p", "farma-note", `Bartek buduje: ${upgradeName("zagroda", pending.level)} — gotowe jutro rano.`),
      );
    else if (level < 3)
      content.append(el("p", "farma-note", `Następna rozbudowa w Stolarni: ${upgradeName("zagroda", level + 1)}.`));
    const tiles = tilesOf(state.areas.zagroda);
    const list = el("ul", "farma-items");
    let free = 0;
    tiles.forEach((tile, index) => {
      if (!tile.plant) {
        free += 1;
        return;
      }
      const entry = plantById(tile.plant);
      if (!entry) return;
      const text = penTileText(state, "zagroda", tile);
      const item = el("li", "farma-item");
      item.dataset.penTile = String(index);
      item.dataset.petted = tile.pet === state.day ? "1" : "0";
      item.append(
        pic(`plon:${tile.plant}`),
        el("span", "farma-item-name", entry.name),
        el("span", "farma-price", `${text.status} ${text.pet}`),
        el("span", "farma-price farma-pen-chances", text.chances),
      );
      list.append(finishRow(item));
    });
    if (!list.children.length) list.append(el("li", "farma-empty", "W Zagrodzie nie rośnie jeszcze żadna roślinka."));
    content.append(list);
    if (free)
      content.append(
        el(
          "p",
          "farma-note",
          `Wolne miejsca: ${free}. Sadzonki roślinek-zwierzątek kupisz u Klementyny w Kozim Sklepiku (grupa „Do Zagrody”).`,
        ),
      );
    if (state.levels.akwarium)
      content.append(
        el("p", "farma-note", "Kaczeńczyk rośnie w akwarium-stawie w szklarni — tam też możesz go pogłaskać."),
      );
    const waiting = unpetted(state).filter((spot) => spot.areaId === "zagroda");
    return ctx.sheets.show({
      title: upgradeName("zagroda", level),
      content,
      className: "is-shop",
      actions: [
        close,
        {
          label: "Pogłaszcz wszystkie",
          primary: true,
          disabled: !waiting.length,
          onClick: () => {
            const result = petAll(state, ["zagroda"]);
            if (result.ok) {
              ctx.onPetAll?.(waiting);
              ctx.toast(
                `Pogłaskane: ${result.count} ${plural(result.count, ["roślinka", "roślinki", "roślinek"])} — mruczą z zadowolenia.`,
              );
            } else ctx.toast("Wszystkie roślinki są już dziś pogłaskane.");
            ctx.refresh();
            open();
          },
        },
      ],
    });
  }

  return { open };
}
