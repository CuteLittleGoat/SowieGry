// Szafa — wygląd Sówki w Sowiej Dziupli (Analiza 7, rozdz. 5; Analiza 7b, rozdz. 5.3; etap D3). Duży podgląd Sówki
// i zakładki: Gatunki (piórka), Stroje (z Garderoby — piórka, oraz kostiumy za Wypluffki), Skórki (Wypluffki), Ślad, Głos
// i Taniec (Wypluffki). Rzecz, której nie mamy, ma cenę i „Kup” — ten sam zakup co w Sowim Butiku (`createStore`
// z shared/dziupla/butik.js). Wybór widać od razu na Sówce w Dziupli i we wszystkich grach.
import { lookState, selectLook } from "../meta/shop.js";
import { itemById } from "../meta/wypluffki.js";
import { drawOwl } from "../world/owl.js";
import { SECTIONS, tileHtml } from "./butik.js";
import { openSheet } from "./sheet.js";

// Zakładki Szafy.
export const WARDROBE_TABS = Object.freeze([
  { id: "gatunki", label: "Gatunki" },
  { id: "stroje", label: "Stroje" },
  { id: "skorki", label: "Skórki" },
  { id: "slad", label: "Ślad" },
  { id: "glos", label: "Głos" },
  { id: "taniec", label: "Taniec" },
]);

// Zamienia znaki specjalne HTML na encje (nazwy rzeczy w szablonach).
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

/** Podpis pod podglądem: gatunek albo skórka i strój. */
export function lookCaption(tiles, profile) {
  const skin = itemById(lookState(profile).skorka);
  const species = tiles.find((tile) => tile.section === "gatunki" && tile.selected);
  const outfit = tiles.find((tile) => tile.section === "stroje" && tile.selected);
  return [skin ? `Skórka: ${skin.label}` : species?.label || "Sówka", outfit?.label || "Bez dodatku"].join(" · ");
}

/**
 * Otwiera Szafę: openWardrobe({ store, cloud, atlas, tab, trigger }) → { root, close(), redraw() }. `redraw()` woła
 * Dziupla, gdy atlas przebuduje grafiki po zmianie gatunku albo skórki.
 */
export function openWardrobe({ store, cloud, atlas, tab = "gatunki", trigger = null } = {}) {
  const state = { tab: WARDROBE_TABS.some((entry) => entry.id === tab) ? tab : "gatunki" };
  // Profil gracza ({} przed wczytaniem).
  const profile = () => cloud?.profile?.() || {};
  const sheet = openSheet({
    title: "Szafa",
    name: "szafa",
    className: "dz-wardrobe-sheet",
    trigger,
    onClose: () => unsubscribe?.(),
  });
  sheet.body.innerHTML = `<div class="dz-wardrobe-preview">
      <canvas data-wardrobe-owl aria-hidden="true"></canvas>
      <p data-wardrobe-look role="status" aria-live="polite"></p>
    </div>
    <div class="dz-shop-tabs is-six" role="tablist" aria-label="Działy Szafy" data-wardrobe-tabs>${WARDROBE_TABS.map(
      (entry) => `<button type="button" role="tab" data-wardrobe-tab="${entry.id}">${entry.label}</button>`,
    ).join("")}</div>
    <div data-wardrobe-panel></div>`;
  const canvas = sheet.body.querySelector("[data-wardrobe-owl]");

  // Rysuje duży podgląd Sówki (wybrany dodatek, gatunek albo skórka z atlasu).
  function redraw() {
    if (sheet.closed() || !atlas?.ready?.()) return;
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(box.width * scale);
    canvas.height = Math.round(box.height * scale);
    const context = canvas.getContext("2d");
    const unit = canvas.height / 1.6;
    context.setTransform(unit, 0, 0, unit, 0, 0);
    drawOwl(context, atlas, canvas.width / unit / 2, 1.5, {
      size: 1.2,
      cosmetic: profile().cosmetics?.selected || "none",
      shadow: false,
    });
  }

  // HTML zakładki Szafy: kafelki działów tej zakładki; w Skórkach „Bez skórki”, w Gatunkach — prośba o zdjęcie skórki.
  function panelHtml(tiles) {
    const sections = SECTIONS.filter((section) => section.wardrobe === state.tab);
    const options = { bankOnline: store.bankOnline() };
    const parts = sections.map((section) => {
      const list = tiles.filter((tile) => tile.section === section.id);
      if (!list.length) return "";
      return `<section class="dz-shop-section" data-shop-section="${section.id}">
          ${sections.length > 1 ? `<h3>${section.label}</h3>` : ""}
          <div class="dz-tiles">${list.map((tile) => tileHtml(tile, options)).join("")}</div>
        </section>`;
    });
    if (state.tab === "skorki") {
      const none = !lookState(profile()).skorka;
      parts.unshift(`<p class="dz-shop-note">Skórka zmienia kolory Sówki we wszystkich grach. „Bez skórki” — wraca gatunek.
          <button type="button" class="dz-tile-button${none ? " is-on" : ""}" data-wear-none="skorka" aria-pressed="${none}">Bez skórki</button></p>`);
    }
    if (state.tab === "gatunki") {
      const skin = itemById(lookState(profile()).skorka);
      if (skin)
        parts.unshift(`<p class="dz-shop-note">Sówka ma skórkę „${escapeHtml(skin.label)}” — gatunek zobaczysz po jej zdjęciu.
          <button type="button" class="dz-tile-button" data-wear-none="skorka">Zdejmij skórkę</button></p>`);
    }
    return parts.join("") || `<p class="dz-shop-empty">Wkrótce coś tu zawiśnie. Hu-hu!</p>`;
  }

  // Rysuje zakładki i bieżący panel, zachowując fokus na tym samym kafelku.
  function render() {
    if (sheet.closed()) return;
    const focusKey =
      document.activeElement?.closest?.("[data-tile]")?.dataset.tile ||
      (document.activeElement?.dataset?.wearNone ? "none" : "");
    const tiles = store.tiles();
    for (const button of sheet.body.querySelectorAll("[data-wardrobe-tab]")) {
      button.setAttribute("aria-selected", String(button.dataset.wardrobeTab === state.tab));
    }
    sheet.body.querySelector("[data-wardrobe-panel]").innerHTML = panelHtml(tiles);
    sheet.body.querySelector("[data-wardrobe-look]").textContent = lookCaption(tiles, profile());
    if (focusKey === "none") sheet.body.querySelector("[data-wear-none]")?.focus({ preventScroll: true });
    else if (focusKey)
      sheet.body.querySelector(`[data-tile="${focusKey}"] button:not([disabled])`)?.focus({ preventScroll: true });
    redraw();
  }

  sheet.root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.wardrobeTab) {
      state.tab = target.dataset.wardrobeTab;
      render();
      target.focus({ preventScroll: true });
    } else if (target.dataset.buy) store.purchase(target.dataset.buy, target, { onDone: render });
    else if (target.dataset.wear) {
      store.wear(target.dataset.wear);
      render();
    } else if (target.dataset.wearNone) {
      if (selectLook(target.dataset.wearNone, null, { cloud })) store.onChange?.();
      render();
    }
  });
  const unsubscribe = cloud?.bank?.onWallet?.(() => render());

  render();
  sheet.body.querySelector(`[data-wardrobe-tab="${state.tab}"]`)?.focus({ preventScroll: true });
  return { root: sheet.root, close: sheet.close, redraw, render };
}
