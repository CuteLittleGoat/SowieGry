// Sowia Farma — Koza Kamerdyner w domu Sówki (nagroda eventu „Noc Żywych Warzyw”, zasady: sim/lodger.js): rysunek na płótnie
// i okno rozmowy z wyborem porannej pomocy. Rysunki (SowieEventy/zombie/lokator.js) wczytują się dopiero, gdy ktoś
// naprawdę mieszka w domu; bez sieci Koza Kamerdyner jest niewidoczna, ale rozmawia i pomaga.
import { createRysunki } from "../../SowieEventy/silnik/rysunki.js";
import { LODGER, LODGER_HELP, LODGER_HELP_IDS } from "../data/lodger.js";
import { chooseHelp, greetLodger, hasLodger, lodgerLine } from "../sim/lodger.js";
import { checkIcon } from "./friend-icons.js";
import { button, el, svgSpan } from "./sheets.js";

const W = 1.42;
// Co tyle sekund Koza Kamerdyner liże znaczek i jak długo.
const STAMP = Object.freeze({ every: 13, lasts: 3.2 });

/** Poza w chwili `time` (s): obok Sówki się cieszy, co jakiś czas liże znaczek, a poza tym stoi. */
export const lodgerPose = (time, near) =>
  near ? "radosna" : time % STAMP.every > STAMP.every - STAMP.lasts ? "znaczek" : "stoi";

/** createLodger(ctx) — ctx: { sheets, state(), toast, play, save(), markDirty() }. */
export function createLodger(ctx) {
  const drawings = createRysunki({ gotowe: ctx.markDirty });
  let art = null;
  let loading = false;

  function load() {
    if (art || loading || !hasLodger()) return;
    loading = true;
    import("../../SowieEventy/zombie/lokator.js")
      .then((module) => {
        art = module;
        ctx.markDirty();
      })
      .catch(() => {})
      .finally(() => {
        loading = false;
      });
  }

  /** Okno rozmowy: dymek dnia i wybór porannej pomocy (od następnego ranka). */
  function talk(line = lodgerLine(ctx.state())) {
    const state = ctx.state();
    if (greetLodger(state)) ctx.save();
    const content = el("div", "farma-talk farma-lodger");
    const head = el("div", "farma-talk-head");
    const about = el("div", "farma-talk-info");
    about.append(el("span", "farma-talk-place", LODGER.name), el("span", "farma-note", LODGER.about));
    head.append(svgSpan(art?.kamerdyner("radosna") || "", "farma-portrait farma-lodger-portrait"), about);
    const box = el("section", "farma-group");
    box.append(el("h3", "", "W czym ma rano pomagać?"));
    const list = el("div", "farma-lodger-help");
    for (const id of LODGER_HELP_IDS) {
      const on = state.lokator.pomoc === id;
      const row = button(
        "",
        () => {
          if (!chooseHelp(ctx.state(), id)) return;
          ctx.play("koza-meee", { volume: 0.4, pitch: 0.8 });
          ctx.save();
          talk(LODGER_HELP[id].chosen);
        },
        { data: { lodgerHelp: id } },
      );
      row.className = `farma-lodger-choice${on ? " is-chosen" : ""}`;
      row.setAttribute("aria-pressed", String(on));
      row.append(el("strong", "", LODGER_HELP[id].name), el("span", "", LODGER_HELP[id].text));
      if (on) row.append(svgSpan(checkIcon({ big: true }), "farma-lodger-check farma-svg"));
      list.append(row);
    }
    box.append(list, el("p", "farma-note", "Zmiana działa od jutra rana."));
    content.append(head, el("p", "farma-talk-bubble", line), box);
    return ctx.sheets.show({
      title: LODGER.name,
      content,
      className: "is-talk is-lodger",
      actions: [{ label: "Do widzenia", onClick: (done) => done() }],
    });
  }

  return Object.freeze({
    load,
    talk,
    ready: () => Boolean(art),
    /** Koza Kamerdyner na swoim kafelku; `time` 0 — bez ruchu. → czy rysunek był gotowy. */
    draw(context, object, { time = 0, near = false } = {}) {
      load();
      if (!art) return false;
      const x = object.x + object.w / 2;
      const y = object.y + object.h - 0.12;
      const breath = time ? Math.sin(time * 2) * 0.012 : 0;
      const hop = near && time ? Math.abs(Math.sin(time * 4)) * 0.05 : 0;
      const h = W * (1 + breath);
      return drawings.rysuj(context, art.kamerdyner(lodgerPose(time, near)), x, y - h / 2 + 0.06 - hop, W, h);
    },
  });
}
