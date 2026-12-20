// Sowia Farma — pasek w strefie kciuka (Analiza 8, rozdz. 6.1–6.2 i 12): konewka, motyka, sierp (stałe miejsca —
// narzędzia nie zajmują plecaka), miejsca na nasiona i przedmioty (2 na start, 4 po „Szerokim pasku”) i plecak — razem
// 6 (8) przycisków, każdy ≥ 44 px, więc mieszczą się na ekranie 320 px. Automatyczne narzędzie (domyślnie): gra sama
// wybiera narzędzie dla stukniętego kafelka, a wybór na pasku decyduje tylko o rodzaju nasion. Stuknięcie narzędzia
// = „używaj tylko tego”, drugie stuknięcie = znowu automat. Pasek poziomu narzędzia (kolor) widać zawsze. Ikony są
// rysowane na płótnie (etap F6 — render/art/items.js): narzędzie w kolorze poziomu albo narzędzie za Wypluffki, plecak
// ze znaczkiem, gdy zostały ≤ 2 wolne miejsca („2”) albo jest pełny („!”).
import { CAN_CAPACITY, LEVEL_COLORS, TOOLS, itemInfo } from "../data/items.js";
import { premiumFor, waterLeft } from "../sim/actions.js";
import { bagFree, bagStatus } from "../sim/bag.js";

export const BAR_TOOLS = Object.freeze(["konewka", "motyka", "sierp"]);

/**
 * Przedmioty na pasku (bez narzędzi): najpierw wybrane nasiona / przedmiot, potem ostatnio używane, potem reszta
 * nasion z plecaka. → lista kluczy (najwyżej `slots`).
 */
export function barKeys(state, ui, slots) {
  const owned = (key) => key && (state.bag[key] || 0) > 0;
  const keys = [];
  const add = (key) => {
    if (owned(key) && !keys.includes(key) && keys.length < slots) keys.push(key);
  };
  add(ui.item);
  add(ui.seedKey);
  for (const key of ui.recent || []) add(key);
  for (const key of Object.keys(state.bag).sort())
    if (key.startsWith("nasiona:") || key.startsWith("sadzonka:")) add(key);
  return keys;
}

// Kreska poziomu narzędzia w jego kolorze (tęczowa — klasą `is-rainbow`).
function levelBar(level) {
  const color = LEVEL_COLORS[Math.min(LEVEL_COLORS.length - 1, level)];
  if (color === "rainbow") return '<i class="farma-level is-rainbow"></i>';
  return `<i class="farma-level" style="background:${color}"></i>`;
}

/**
 * Rysuje pasek w `node`. `handlers`: { onTool(tool), onItem(key), onBag() }; `picture(key)` → węzeł obrazka przedmiotu,
 * `toolIcon(tool, level, premiumId)` → węzeł ikony narzędzia, `bagIcon(status)` → węzeł ikony plecaka.
 */
export function renderToolbar(
  node,
  state,
  ui,
  handlers,
  { picture = () => null, toolIcon = () => null, bagIcon = () => null } = {},
) {
  node.replaceChildren();
  for (const tool of BAR_TOOLS) {
    const premium = premiumFor(state, tool);
    const level = state.levels[tool] || 0;
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "farma-slot-button";
    slot.dataset.tool = tool;
    slot.setAttribute("aria-pressed", String(ui.tool === tool));
    const name = premium ? premium.name : TOOLS[tool].names[level];
    slot.setAttribute("aria-label", `${name}${ui.tool === tool ? " (wybrane)" : ""}`);
    const icon = toolIcon(tool, level, premium?.id || null);
    if (icon) slot.append(icon);
    slot.insertAdjacentHTML("beforeend", levelBar(premium ? premium.level : level));
    if (tool === "konewka") {
      const capacity = CAN_CAPACITY[Math.min(CAN_CAPACITY.length - 1, level)];
      const left = premium?.bottomless ? Infinity : waterLeft(state);
      const water = document.createElement("span");
      water.className = "farma-water";
      water.dataset.water = "";
      water.textContent = left === Infinity ? "∞" : String(left);
      water.setAttribute("aria-label", left === Infinity ? "Bez dna" : `Woda: ${left} z ${capacity}`);
      slot.append(water);
    }
    if (premium) {
      const uses = document.createElement("span");
      uses.className = "farma-uses";
      uses.textContent = String(premium.left);
      slot.append(uses);
    }
    slot.addEventListener("click", () => handlers.onTool(tool));
    node.append(slot);
  }
  const slots = state.levels.pasek ? 4 : 2;
  const keys = barKeys(state, ui, slots);
  for (let at = 0; at < slots; at += 1) {
    const key = keys[at];
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "farma-slot-button is-item";
    if (!key) {
      slot.disabled = true;
      slot.setAttribute("aria-label", "Puste miejsce");
    } else {
      const info = itemInfo(key);
      const selected = key === ui.item || (key === ui.seedKey && !ui.item);
      slot.dataset.item = key;
      slot.setAttribute("aria-pressed", String(selected));
      slot.setAttribute("aria-label", `${info.name} × ${state.bag[key]}`);
      const image = picture(key);
      if (image) slot.append(image);
      const count = document.createElement("span");
      count.className = "farma-count";
      count.textContent = String(state.bag[key]);
      slot.append(count);
      slot.addEventListener("click", () => handlers.onItem(key));
    }
    node.append(slot);
  }
  const bag = document.createElement("button");
  bag.type = "button";
  bag.className = "farma-slot-button is-bag";
  bag.dataset.bag = "";
  const status = bagStatus(state);
  bag.dataset.status = status;
  const free = bagFree(state);
  bag.setAttribute(
    "aria-label",
    status === "pelny" ? "Plecak (pełny)" : status === "prawie" ? `Plecak (wolne miejsca: ${free})` : "Plecak",
  );
  const image = bagIcon(status);
  if (image) bag.append(image);
  if (status !== "ok") {
    const badge = document.createElement("span");
    badge.className = "farma-bag-badge";
    badge.textContent = status === "pelny" ? "!" : String(free);
    bag.append(badge);
  }
  bag.addEventListener("click", () => handlers.onBag());
  node.append(bag);
}
