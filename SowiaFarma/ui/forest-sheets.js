// Sowia Farma — arkusze Lasu za farmą (Analiza 13, etap L5): Album ciem (z gałęzi z latarenką na Ćmiej polance,
// z plecaka i z karty „Poranek”) oraz blok „W nocy przyleciały:” na karcie „Poranek” (ćmy z rysunkami, „Nowa
// w albumie!”, Dziupaki za nowe, Lampka z ćmami za cały album). Album to lista jak gablota w Kuźni: znana ćma —
// rysunek, nazwa, żart i ile razy przyleciała; nieznana — szara sylwetka, „???” i podpowiedź, kiedy przylatuje.
// Okna jak reszta Farmy (`sheets.show`), stan z sim/forest.js; rysunki ciem — render/items.js `mothCanvas`.
import { plural } from "../config.js";
import { LANTERN, MOTHS, MOTH_IDS } from "../data/forest.js";
import { DECOR } from "../data/items.js";
import { albumCount, gladeOpen, lanternHung } from "../sim/forest.js";
import { iconElement, iconRatio } from "./icons.js";
import { button, el, finishRow, picture } from "./sheets.js";

const PIC_PX = 40;
// Większe rysunki ciem w bloku na karcie „Poranek”.
const MORNING_PX = 56;

// Pory roku w podpowiedzi albumu („tylko jesienią i zimą”).
const SEASON_WHEN = Object.freeze({ wiosna: "wiosną", lato: "latem", jesien: "jesienią", zima: "zimą" });

/** Podpowiedź przy ćmie, której jeszcze nie ma w albumie: kiedy przylatuje (pora roku, pogoda, festyn, rzadka). */
export function mothHint(id) {
  const moth = MOTHS[id];
  if (!moth) return "";
  if (moth.festival) return "Przylatuje w noc po festynie.";
  if (moth.weather?.includes("mgla")) return "Przylatuje tylko w mgliste noce.";
  if (moth.weather) return "Przylatuje, gdy rano pada, grzmi albo świeci tęcza.";
  if (moth.seasons) return `Przylatuje tylko ${moth.seasons.map((season) => SEASON_WHEN[season]).join(" i ")}.`;
  if (moth.weight <= 1) return "Rzadki gość — trzeba cierpliwości.";
  return "Przylatuje często — wystarczy latarenka.";
}

/** Linijka o latarence w albumie: wisi / zawieś na Ćmiej polance / najpierw odzyskaj polanę. */
function lanternNote(state) {
  if (lanternHung(state)) return "Latarenka wisi — rano policzysz ćmy.";
  if (gladeOpen(state, "polanka")) return "Zawieś latarenkę na gałęzi na Ćmiej polance — rano policzysz ćmy.";
  return "Latarenka czeka na Ćmiej polance — najpierw odzyskaj tę polanę w Lesie.";
}

/** Ile razy przyleciała („przyleciała 3 razy”). */
const timesText = (count) => `przyleciała ${count} ${plural(count, ["raz", "razy", "razy"])}`;

/** Arkusze Lasu: `ctx` — { sheets, state(), items, play(name, options) }. */
export function createForestSheets(ctx) {
  const px = () => PIC_PX * iconRatio();
  const lampName = DECOR[LANTERN.decor]?.name || "Lampka z ćmami";

  /** Album ciem: 12 ciem po kolei (znane i sylwetki), ile jest, co z latarenką i nagrodą. `onBack` — „Wróć”. */
  function album({ onBack = null } = {}) {
    const state = ctx.state();
    const moths = state.las?.moths || {};
    const have = albumCount(state);
    const content = el("div", "farma-album");
    content.dataset.album = String(have);
    content.append(el("p", "farma-note", `W albumie: ${have} z ${MOTH_IDS.length} ciem. ${lanternNote(state)}`));
    const done = have === MOTH_IDS.length;
    content.append(
      el(
        "p",
        done ? "farma-gift" : "farma-note",
        done
          ? `Cały album! ${lampName} ${state.decor?.lampa === LANTERN.decor ? "stoi w chatce" : "czeka w Przytulnym Gniazdku („Ustaw”)"}.`
          : `Za każdą nową ćmę — ${LANTERN.reward} Dziupaków, za cały album — ${lampName} do chatki.`,
      ),
    );
    const list = el("ul", "farma-items");
    for (const id of MOTH_IDS) {
      const seen = Math.max(0, Math.floor(Number(moths[id]) || 0));
      const item = el("li", `farma-item${seen ? "" : " is-locked"}`);
      item.dataset.moth = id;
      item.dataset.found = seen ? "1" : "0";
      item.append(
        picture(ctx.items.mothCanvas(id, px(), !seen)),
        el("span", "farma-item-name", seen ? MOTHS[id].name : "???"),
        el("span", "farma-price", seen ? `${MOTHS[id].joke} · ${timesText(seen)}` : mothHint(id)),
      );
      list.append(finishRow(item));
    }
    content.append(list, el("p", "farma-note", "Te ćmy są z Lasu — spokojne. Zadziorne mieszkają w kopalni."));
    const actions = [{ label: "Zamknij", primary: true, onClick: (close) => close() }];
    if (onBack)
      actions.unshift({
        label: "Wróć",
        onClick: (close) => {
          close();
          onBack();
        },
      });
    return ctx.sheets.show({ title: "Album ciem", content, className: "is-album", actions });
  }

  /**
   * Blok na karcie „Poranek” po nocy z latarenką (zdarzenie `moths` z sim/forest.js): rysunki ciem z nazwami, „Nowa
   * w albumie!”, Dziupaki za nowe, Lampka z ćmami za cały album i przycisk „Album ciem” (`onBack` — „Wróć” z albumu,
   * np. z powrotem do karty „Poranek”). → węzeł `article`.
   */
  function mothsCard(event, { onBack = null } = {}) {
    const card = el("article", "farma-letter farma-moths");
    card.dataset.moths = event.list.join(" ");
    card.append(el("h3", "", "W nocy przyleciały:"));
    const list = el("ul", "farma-moth-list");
    for (const id of event.list) {
      const fresh = event.fresh.includes(id);
      const item = el("li", fresh ? "is-fresh" : "");
      item.dataset.moth = id;
      item.append(
        iconElement(ctx.items.mothCanvas(id, MORNING_PX * iconRatio()), MORNING_PX, "farma-icon farma-moth-pic"),
      );
      item.append(el("span", "farma-moth-name", MOTHS[id]?.name || id));
      if (fresh) item.append(el("span", "farma-moth-new", "Nowa w albumie!"));
      list.append(item);
    }
    card.append(list, el("p", "", "Sówka policzyła je i wypuściła. Te ćmy są z Lasu — spokojne."));
    if (event.money) card.append(el("p", "farma-gift", `Za nowe ćmy w albumie: +${event.money} Dziupaków.`));
    if (event.complete) card.append(el("p", "farma-gift", `Cały Album ciem! W chatce czeka ${lampName}.`));
    card.append(
      button(
        "Album ciem",
        () => {
          ctx.play?.("klik", { volume: 0.4, pitch: 1.2 });
          album({ onBack });
        },
        { data: { album: "" } },
      ),
    );
    return card;
  }

  return { album, mothsCard };
}
