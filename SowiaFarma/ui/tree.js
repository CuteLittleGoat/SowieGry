// Sowia Farma — arkusz Sowiego Drzewka (etap 3, P8; Analiza 9, rozdz. 10.6): listki (wolne / wszystkie / w drzewku),
// zakładki gałęzi z opiekunami z Sowiogrodu, pąki do rozwinięcia za listki i „Przesadź” (zwrot wszystkich listków —
// za darmo, poza wyprawą). Otwiera się po stuknięciu drzewka w chatce i przyciskiem w Przedsionku kopalni (wtedy „Wróć”
// prowadzi z powrotem do Przedsionka). Czynności — czyste funkcje z sim/tree.js; ikonki — ui/tree-icons.js.
import { plural } from "../config.js";
import { FRIENDS, FRIEND_GENITIVE } from "../data/friends.js";
import { BRANCHES, BUDS, BUD_IDS } from "../data/tree.js";
import { CLASSES } from "../data/mine.js";
import { canOpenBud, openBud, replantTree, treeView } from "../sim/tree.js";
import { mineOf } from "../sim/mine.js";
import { button, el, finishRow, svgSpan } from "./sheets.js";
import { branchIcon, budIcon, leafIcon, treeIcon } from "./tree-icons.js";

// Zakładki: gałęzie z opiekunem i wspólna zakładka konarów klas.
export const TREE_TABS = Object.freeze([
  Object.freeze({ id: "korzenie", label: "Korzenie", branches: Object.freeze(["korzenie"]) }),
  Object.freeze({ id: "pien", label: "Pień", branches: Object.freeze(["pien"]) }),
  Object.freeze({
    id: "konary",
    label: "Konary",
    branches: Object.freeze(["wojowniczka", "czarodziejka", "poszukiwaczka"]),
  }),
  Object.freeze({ id: "korona", label: "Korona", branches: Object.freeze(["korona"]) }),
  Object.freeze({ id: "farma", label: "Farma", branches: Object.freeze(["farma"]) }),
]);

// Dymki opiekunów gałęzi (podpowiedź nad listą pąków).
export const KEEPER_TIPS = Object.freeze({
  korzenie: "Mocne korzenie to podstawa — z nimi wytrzymasz w kopalni dłużej!",
  pien: "Mee! Silny pień to mocniejsze ciosy. Moje kowadło to potwierdza.",
  korona: "Skarby lubią tych, co patrzą w górę — i w głąb kopalni!",
  farma: "Drzewko pomaga też na grządkach: konewka, skrzynka i nasiona z wiatrem.",
});

export const leavesText = (count) => `${count} ${plural(count, ["listek", "listki", "listków"])}`;
const flowersText = (count) => `${count} ${plural(count, ["kwiatek", "kwiatki", "kwiatków"])}`;

/** Pąki gałęzi w kolejności katalogu. */
export const branchBuds = (branch) => BUD_IDS.filter((id) => BUDS[id].branch === branch);

/** Stan pąka w arkuszu: "open" (rozwinięty), "ready" (można rozwinąć) albo "locked" (z powodem z `canOpenBud`). */
export function budState(state, id) {
  if ((state.tree?.buds || []).includes(id)) return { stan: "open" };
  const check = canOpenBud(state, id);
  return check.ok ? { stan: "ready" } : { stan: "locked", ...check };
}

/** Dlaczego pąk jest zamknięty — krótki napis pod nazwą. */
export function lockText(lock, free) {
  if (lock.reason === "najpierw") return `Najpierw: ${BUDS[lock.requires]?.name || "poprzedni pąk"}.`;
  if (lock.reason === "przyjazn") {
    const [who, need] = lock.friend;
    return `Otworzy go przyjaźń: ${flowersText(need)} u ${FRIEND_GENITIVE[who] || FRIENDS[who]?.short || who}.`;
  }
  if (lock.reason === "w-wyprawie") return "Drzewko zmienisz po powrocie z wyprawy.";
  if (lock.reason === "malo-listkow") return `Za mało listków (wolne: ${free}).`;
  return "";
}

/**
 * `ctx`: { sheets, state(), toast(text), play(name, opcje), refresh(), onChange() — zapis po zmianie drzewka }.
 * → { tree({ onBack } = {}) } — `onBack` (Przedsionek): przycisk „Wróć” zamiast „Zamknij”.
 */
export function createTreeSheets(ctx) {
  let tab = null;

  /** Pierwsza zakładka z pąkiem do rozwinięcia (albo Korzenie). */
  function startTab(state) {
    const found = TREE_TABS.find((entry) =>
      entry.branches.some((branch) => branchBuds(branch).some((id) => budState(state, id).stan === "ready")),
    );
    return (found || TREE_TABS[0]).id;
  }

  // Wiersz pąka: nazwa, opis, stan i przycisk „Rozwiń” (albo dlaczego jeszcze nie).
  function budRow(state, id, free, options) {
    const info = BUDS[id];
    const status = budState(state, id);
    const item = el("li", `farma-item farma-tree-bud is-${status.stan}`);
    item.dataset.treeBud = id;
    item.dataset.budState = status.stan;
    const pic = el("span", "farma-pic farma-tree-pic");
    pic.innerHTML = budIcon(status.stan, info.branch, { big: true });
    item.append(pic, el("span", "farma-item-name", info.name), el("span", "farma-tree-text", info.text));
    if (status.stan === "open") item.append(el("span", "farma-price farma-tree-open", "Rozwinięty"));
    else {
      const cost = el("span", "farma-price farma-tree-cost");
      cost.append(svgSpan(leafIcon()), el("span", "", leavesText(info.cost)));
      item.append(cost);
      if (status.stan === "locked" && status.reason !== "malo-listkow")
        item.append(el("span", "farma-note farma-tree-lock", lockText(status, free)));
      item.append(
        button("Rozwiń", () => open(id, options), {
          primary: status.stan === "ready",
          disabled: status.stan !== "ready",
          data: { treeOpen: id },
        }),
      );
    }
    return finishRow(item);
  }

  // Sekcja gałęzi drzewka z jej pąkami.
  function branchSection(state, branch, free, options) {
    const info = BRANCHES[branch];
    const section = el("section", "farma-tree-branch");
    section.dataset.treeBranch = branch;
    section.append(el("h3", "farma-tree-branch-title", info.name));
    if (info.keeper) {
      const tip = el("p", "farma-note farma-tree-keeper");
      tip.append(el("strong", "", `${FRIENDS[info.keeper]?.short || info.keeper}: `), `„${KEEPER_TIPS[branch] || ""}”`);
      section.append(tip);
    } else if (info.cls) {
      const chosen = mineOf(state).cls === info.cls;
      section.append(
        el(
          "p",
          "farma-note farma-tree-keeper",
          `Działa tylko klasą ${CLASSES[info.cls]?.name || info.cls}${chosen ? " — Twoja klasa w Przedsionku." : "."}`,
        ),
      );
    }
    const list = el("ul", "farma-items farma-tree-buds");
    for (const id of branchBuds(branch)) list.append(budRow(state, id, free, options));
    section.append(list);
    return section;
  }

  // Arkusz Sowiego Drzewka: listki, zakładki gałęzi, pąki, „Przesadź”.
  function tree(options = {}) {
    const state = ctx.state();
    const view = treeView(state);
    const running = Boolean(mineOf(state).run);
    if (!TREE_TABS.some((entry) => entry.id === tab)) tab = startTab(state);
    const content = el("div", "farma-tree");
    const head = el("div", "farma-tree-head");
    const count = el("p", "farma-tree-count");
    count.dataset.treeLeaves = `${view.free}/${view.total}`;
    count.append(
      el("strong", "", `Wolne listki: ${view.free}`),
      el("span", "", ` · wszystkie: ${view.total} · w drzewku: ${view.spent}`),
    );
    head.append(svgSpan(treeIcon({ big: true }), "farma-svg farma-tree-icon"), count);
    content.append(head);
    content.append(
      el(
        "p",
        "farma-note",
        "Listek dostajesz za każdy próg przyjaźni — 2, 4, 6, 8 i 10 kwiatków — u mieszkańców Sowiogrodu i wędrownych gości. Pąki działają na wyprawach (konary — tylko swoją klasą), a Gałązka Farmy — na farmie.",
      ),
    );
    if (running) content.append(el("p", "farma-note farma-mine-why", "Drzewko zmienisz po powrocie z wyprawy."));
    const tabs = el("div", "farma-tree-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Gałęzie drzewka");
    for (const entry of TREE_TABS) {
      const ids = entry.branches.flatMap((branch) => branchBuds(branch));
      const opened = ids.filter((id) => view.buds.includes(id)).length;
      const node = button(
        "",
        () => {
          tab = entry.id;
          ctx.play("klik", { volume: 0.3 });
          tree(options);
        },
        { data: { treeTab: entry.id } },
      );
      node.className = `farma-tree-tab${entry.id === tab ? " is-on" : ""}`;
      node.setAttribute("aria-pressed", String(entry.id === tab));
      node.append(
        svgSpan(branchIcon(entry.id, { big: true }), "farma-svg"),
        el("span", "farma-tree-tab-name", entry.label),
        el("small", "", `${opened} / ${ids.length}`),
      );
      tabs.append(node);
    }
    content.append(tabs);
    const current = TREE_TABS.find((entry) => entry.id === tab);
    for (const branch of current.branches) content.append(branchSection(state, branch, view.free, options));
    const close = options.onBack
      ? { label: "Wróć", data: { treeBack: "1" }, onClick: (done) => (done(), options.onBack()) }
      : { label: "Zamknij", data: { treeClose: "1" }, onClick: (done) => done() };
    return ctx.sheets.show({
      title: "Sowie Drzewko",
      content,
      className: "is-tree",
      actions: [
        {
          label: "Przesadź",
          data: { treeReplant: "1" },
          disabled: running || !view.buds.length,
          onClick: () => confirmReplant(options),
        },
        { ...close, primary: true },
      ],
    });
  }

  // Rozwinięcie pąka (dźwięk liścia, komunikat) i odświeżenie arkusza.
  function open(id, options) {
    const result = openBud(ctx.state(), id);
    if (!result.ok) {
      ctx.toast(lockText(result, treeView(ctx.state()).free) || "Tego pąka nie da się teraz rozwinąć.");
      return;
    }
    ctx.play("lisc", { volume: 0.5, pitch: 1.2 });
    ctx.toast(`Rozwinięty pąk: ${BUDS[id].name}! ${BUDS[id].text}`);
    ctx.onChange();
    tree(options);
  }

  // Pytanie „Przesadzić drzewko?”: pąki znów zamknięte, wydane listki wracają do rozdania (za darmo).
  function confirmReplant(options) {
    const view = treeView(ctx.state());
    return ctx.sheets.show({
      title: "Przesadzić drzewko?",
      content: el(
        "p",
        "farma-note",
        `Wszystkie pąki znów będą zamknięte, a ${leavesText(view.spent)} wróci do rozdania. Przesadzenie jest za darmo — potem rozwiń pąki od nowa, jak chcesz.`,
      ),
      className: "is-tree",
      actions: [
        { label: "Anuluj", onClick: () => tree(options) },
        {
          label: "Przesadź",
          primary: true,
          data: { treeReplantYes: "1" },
          onClick: () => {
            const result = replantTree(ctx.state());
            if (result.ok) {
              ctx.play("lisc", { volume: 0.5, pitch: 0.8 });
              ctx.toast(`Drzewko przesadzone — ${leavesText(result.returned)} do rozdania od nowa.`);
              ctx.onChange();
            } else ctx.toast("Drzewko zmienisz po powrocie z wyprawy.");
            tree(options);
          },
        },
      ],
    });
  }

  return { tree };
}
