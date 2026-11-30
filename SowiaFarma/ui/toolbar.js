// Sowia Farma — pasek w strefie kciuka (Analiza 8, rozdz. 6.1–6.2 i 12): konewka, motyka, sierp (stałe miejsca —
// narzędzia nie zajmują plecaka), miejsca na nasiona i przedmioty (2 na start, 4 po „Szerokim pasku”) i plecak — razem
// 6 (8) przycisków, każdy ≥ 44 px, więc mieszczą się na ekranie 320 px. Automatyczne narzędzie (domyślnie): gra sama
// wybiera narzędzie dla stukniętego kafelka, a wybór na pasku decyduje tylko o rodzaju nasion. Stuknięcie narzędzia
// = „używaj tylko tego”, drugie stuknięcie = znowu automat. Pasek poziomu narzędzia (kolor) widać zawsze.
import { CAN_CAPACITY, LEVEL_COLORS, TOOLS, itemInfo } from "../data/items.js";
import { premiumFor, waterLeft } from "../sim/actions.js";

export const BAR_TOOLS = Object.freeze(["konewka", "motyka", "sierp"]);

// Proste ikony narzędzi (rysunki zastępcze F2; ostateczne SVG — F3).
const ICONS = Object.freeze({
  konewka:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 20h22v16a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#4d9de0" stroke="#3b2f4a" stroke-width="3"/><path d="M32 24l10-8" stroke="#3b2f4a" stroke-width="4" stroke-linecap="round"/><path d="M14 20a7 7 0 0 1 14 0" fill="none" stroke="#3b2f4a" stroke-width="3"/><circle cx="43" cy="14" r="3" fill="#5cc8e8"/></svg>',
  motyka:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 40L34 12" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/><path d="M28 8h14l-4 9H26z" fill="#c9c3d3" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/></svg>',
  sierp:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 8a14 14 0 0 1 2 24" fill="none" stroke="#c9c3d3" stroke-width="7" stroke-linecap="round"/><path d="M30 8a14 14 0 0 1 2 24" fill="none" stroke="#3b2f4a" stroke-width="2"/><path d="M28 32L14 42" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/></svg>',
  plecak:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="12" width="28" height="30" rx="8" fill="#ff9d4d" stroke="#3b2f4a" stroke-width="3"/><path d="M18 12a6 6 0 0 1 12 0" fill="none" stroke="#3b2f4a" stroke-width="3"/><rect x="16" y="26" width="16" height="10" rx="3" fill="#f4c542" stroke="#3b2f4a" stroke-width="2"/></svg>',
});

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

function levelBar(level) {
  const color = LEVEL_COLORS[Math.min(LEVEL_COLORS.length - 1, level)];
  if (color === "rainbow") return '<i class="farma-level is-rainbow"></i>';
  return `<i class="farma-level" style="background:${color}"></i>`;
}

/** Rysuje pasek w `node`. `handlers`: { onTool(tool), onItem(key), onBag() }; `picture(key)` → węzeł obrazka. */
export function renderToolbar(node, state, ui, handlers, { picture = () => null } = {}) {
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
    slot.innerHTML = `${ICONS[tool]}${levelBar(premium ? premium.level : level)}`;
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
  bag.setAttribute("aria-label", "Plecak");
  bag.innerHTML = ICONS.plecak;
  bag.addEventListener("click", () => handlers.onBag());
  node.append(bag);
}
