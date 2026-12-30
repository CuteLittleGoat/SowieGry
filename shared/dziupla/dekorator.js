// Dekorator Dziupli (Analiza 7, rozdz. 6; etap D4). Arkusz z listą miejsc w pokoju; stuknięcie miejsca → wybór:
// półka — roślinki wyhodowane w grach (Sowie Ogrody, Łącz i Hoduj, Sowie Trójki, Sowia Farma — rysunki z gier, zablokowane
// z kłódką i opisem, skąd je wziąć), obrazek — odblokowane zdjęcia Galerii, pozostałe miejsca — ozdoby za granie (kłódka,
// warunek i pasek postępu), za piórka (cena i „Kup”) i „Premium” za Wypluffki (ten sam zakup co w Sowim Butiku).
// Od 2026-12-06 piórko, kłódki i błysk „Premium” są rysowane (shared/dziupla/butik-icons.js — jak w Sowim Butiku).
// Ozdoba bez gotowego rysunku ma naklejkę „Wkrótce” (`isDrawn` — grafiki w etapie D5). Wybór widać od razu w pokoju;
// zapis zmiany jednego miejsca (`placeDecor` — klucz po kluczu) po ok. 1 s.
import { itemById } from "../meta/wypluffki.js";
import { WYPLUFFKA_SVG, isDrawn } from "./art.js";
import { uiIcon } from "./butik-icons.js";
import { SHELF, SLOTS, decorById, decorForSlot, slotById } from "./items.js";
import { drawPotPlant, fitPlantScale, plantShapesFor } from "./plants.js";
import { openSheet } from "./sheet.js";
import {
  buyDecor,
  goalProgress,
  isUnlocked,
  normalizeDziupla,
  placeDecor,
  resolvePlaced,
  shelfPlants,
  shelfSlots,
  unlockContext,
} from "./state.js";

// Zapis zmiany miejsca (jak inne zmiany wyglądu — po chwili, jednym zapisem profilu).
export const DECOR_SAVE_MS = 1000;

// Grupy roślinek półki (Analiza 7, rozdz. 6.2).
export const PLANT_GROUPS = Object.freeze([
  { game: "ogrody", label: "Sowie Ogrody" },
  { game: "szklarnia", label: "Łącz i Hoduj" },
  { game: "trojki", label: "Sowie Trójki" },
  { game: "farma", label: "Sowia Farma" },
]);

const number = new Intl.NumberFormat("pl-PL");
// Zamienia znaki specjalne HTML na encje (nazwy ozdób, roślinek i zdjęć).
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

/** Nazwa tego, co stoi w miejscu (`null` — „Pusto”; zdjęcie — tytuł z Galerii). */
export function placedLabel(slotId, id, photos = []) {
  if (id === null || id === undefined) return "Pusto";
  if (slotById(slotId)?.photo) return photos.find((photo) => photo.id === id)?.title || "Zdjęcie z Galerii";
  return decorById(id)?.label || id;
}

/**
 * Opcje ozdób dla miejsca (czysta funkcja): { slot, context, placed } → lista { id, label, text, state, price,
 * share, premium, drawn, selected } — `state`: "wybrane" | "masz" | "zablokowane" (warunek za granie, `share` — postęp
 * 0–1) | "piorka" (do kupienia za piórka) | "premium" (za Wypluffki — w Sowim Butiku) | "wkrotce" (bez rysunku).
 * Nagroda Sowiego Eventu jest na liście dopiero, gdy gracz ją ma (wcześniej byłaby niespodzianką zdradzoną za wcześnie).
 */
export function decorOptions(slotId, context, placed) {
  const known = decorForSlot(slotId).filter((item) => !item.nagroda || isUnlocked(item, context));
  return known.map((item) => {
    const unlocked = isUnlocked(item, context);
    const drawn = isDrawn(item.id);
    const progress = item.goals ? goalProgress(item.goals, context) : null;
    let state = "masz";
    if (!drawn) state = "wkrotce";
    else if (!unlocked && item.premium) state = "premium";
    else if (!unlocked && item.feathers && !(progress && progress.done)) state = "piorka";
    else if (!unlocked) state = "zablokowane";
    if (unlocked && drawn && placed[slotId] === item.id) state = "wybrane";
    return {
      id: item.id,
      label: item.label,
      text: item.text || (item.start ? "Od początku" : ""),
      state,
      price: item.feathers || (item.premium ? itemById(item.premium)?.cena : 0) || 0,
      share: progress ? progress.share : unlocked ? 1 : 0,
      premium: Boolean(item.premium),
      drawn,
      selected: unlocked && placed[slotId] === item.id,
    };
  });
}

/**
 * Otwiera Dekorator: openDecorator({ cloud, store, academy, trigger, slot, onChange }) → { root, close(), show(slot) }.
 * `store` — wspólna logika zakupu z Sowiego Butiku (ozdoby premium), `slot` — od razu wybór dla miejsca (np.
 * „polka-2” po stuknięciu miejsca na półce), `onChange()` — po każdej zmianie (przerysowanie pokoju).
 */
export function openDecorator({
  cloud,
  store,
  academy = () => globalThis.SowieAcademy,
  gallery = () => globalThis.SowieOwlGallery,
  trigger = null,
  slot = null,
  onChange = () => {},
} = {}) {
  let unsubscribe = null;
  // Zmiana Akademii (np. nowe piórka) — odświeżenie otwartego widoku.
  const onAcademy = () => !sheet.closed() && refresh();
  const sheet = openSheet({
    title: "Dekorator Dziupli",
    name: "dekorator",
    className: "dz-decor-sheet",
    trigger,
    onClose: () => {
      unsubscribe?.();
      window.removeEventListener("sowie:academy-changed", onAcademy);
    },
  });
  const state = { slot: null };
  // Profil gracza, odblokowania (postęp, zakupy, Wypluffki, Galeria) i zdjęcia Galerii.
  const profile = () => cloud?.profile?.() || {};
  const context = () => unlockContext({ profile: profile(), wallet: store?.wallet?.() || null });
  const photos = () => gallery()?.PHOTOS || [];

  // Stawia rzecz `id` (null — pusto) w miejscu `slotId`: zapis w profilu po DECOR_SAVE_MS i przerysowanie pokoju.
  function place(slotId, id) {
    cloud?.updateProfile?.((current) => placeDecor(current, slotId, id), { delayMs: DECOR_SAVE_MS });
    onChange(slotId);
  }

  // --- lista miejsc -------------------------------------------------------------------------------------------------
  // Lista miejsc: półka (zablokowane miejsca z warunkiem albo ceną) i miejsca w pokoju z tym, co tam stoi.
  function showList() {
    state.slot = null;
    const ctx = context();
    const placed = resolvePlaced(profile().dziupla, ctx);
    const count = shelfSlots(ctx);
    const shelf = Array.from({ length: SHELF.max }, (_, index) => {
      const key = `polka-${index + 1}`;
      if (index < count) {
        const plant = shelfPlants(ctx).find((entry) => entry.id === placed[key]);
        return `<li><button type="button" class="dz-place" data-place="${key}"><strong>Miejsce ${index + 1}</strong><span>${escapeHtml(plant?.label || "Pusto — stuknij, żeby postawić roślinkę")}</span></button></li>`;
      }
      const extra = SHELF.extra.find((entry) => entry.slot === key);
      const premium = itemById(extra?.premium);
      return `<li><button type="button" class="dz-place is-locked" data-place-locked="${key}"><strong>${uiIcon("klodka", { inline: true })} Miejsce ${index + 1}</strong><span>${escapeHtml(extra?.text || "")}${premium ? ` albo ${number.format(premium.cena)} Wypluffków w Sowim Butiku` : ""}</span></button></li>`;
    }).join("");
    const others = SLOTS.map(
      (entry) =>
        `<li><button type="button" class="dz-place" data-place="${entry.id}"><strong>${escapeHtml(entry.label)}</strong><span>${escapeHtml(placedLabel(entry.id, placed[entry.id], photos()))}</span></button></li>`,
    ).join("");
    sheet.body.innerHTML = `<p class="dz-shop-note">Stuknij miejsce, żeby wybrać, co tam stoi. Zmiany widać od razu w dziupli.</p>
      <section class="dz-shop-section"><h3>Półka z roślinkami z gier</h3><ul class="dz-places">${shelf}</ul></section>
      <section class="dz-shop-section"><h3>Pokój</h3><ul class="dz-places">${others}</ul></section>`;
  }

  // --- wybór dla miejsca ---------------------------------------------------------------------------------------------
  const back = `<button type="button" class="dz-tile-button dz-decor-back" data-decor-back>← Wszystkie miejsca</button>`;

  // Wybór roślinki dla miejsca na półce: grupy według gier, zablokowane z opisem, skąd je wziąć.
  function plantPicker(slotId) {
    const ctx = context();
    const placed = resolvePlaced(profile().dziupla, ctx);
    const plants = shelfPlants(ctx);
    // Kafelek roślinki z podglądem, „Postaw” albo kłódką z opisem.
    const tile = (plant) => {
      const selected = placed[slotId] === plant.id;
      return `<article class="dz-tile${plant.available ? "" : " is-soon"}" data-tile="${plant.id}">
          <canvas class="dz-plant-preview" data-plant-preview="${plant.id}" aria-hidden="true"></canvas>
          <strong class="dz-tile-name">${escapeHtml(plant.label)}</strong>
          ${
            plant.available
              ? `<button type="button" class="dz-tile-button${selected ? " is-on" : ""}" data-pick="${plant.id}" aria-pressed="${selected}" aria-label="${selected ? "Stoi tu" : "Postaw"}: ${escapeHtml(plant.label)}">${selected ? "Stoi tu" : "Postaw"}</button>`
              : `<small class="dz-tile-rarity">${uiIcon("klodka", { inline: true })} ${escapeHtml(plant.text)}</small>`
          }
        </article>`;
    };
    const groups = PLANT_GROUPS.map((group) => {
      const list = plants.filter((plant) => plant.game === group.game);
      const open = list.filter((plant) => plant.available).length;
      return `<section class="dz-shop-section"><h3>${group.label} <small>(${open} z ${list.length})</small></h3>
          <div class="dz-tiles">${list.map(tile).join("")}</div></section>`;
    }).join("");
    const empty = placed[slotId] === null;
    sheet.body.innerHTML = `${back}<h3 class="dz-decor-title">Półka — miejsce ${slotId.slice(6)}</h3>
      <button type="button" class="dz-tile-button${empty ? " is-on" : ""}" data-pick-empty aria-pressed="${empty}">Pusto</button>
      ${groups}`;
    drawPreviews();
  }

  // Miniatury roślinek: te same rysunki co na półce (doniczka na dole płótna, cała roślinka w środku).
  function drawPreviews() {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    for (const canvas of sheet.body.querySelectorAll("[data-plant-preview]")) {
      const box = canvas.getBoundingClientRect();
      if (!box.width) continue;
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      const context = canvas.getContext("2d");
      context.setTransform(scale, 0, 0, scale, 0, 0);
      drawPotPlant(context, plantShapesFor(context), canvas.dataset.plantPreview, {
        x: box.width / 2,
        bottom: box.height,
        scale: fitPlantScale(box.width, box.height),
        stage: 5,
        time: 0.3,
        pot: resolvePlaced(profile().dziupla, unlockContext({ profile: profile() })).doniczki,
      });
    }
  }

  // Wybór zdjęcia z Galerii na obrazek (tylko odblokowane).
  function photoPicker() {
    const ctx = context();
    const placed = resolvePlaced(profile().dziupla, ctx);
    const list = photos();
    // Kafelek zdjęcia z miniaturą i „Powieś”.
    const thumb = (photo) => {
      const open = ctx.photos.has(photo.id);
      const selected = placed.obrazek === photo.id;
      return `<article class="dz-tile${open ? "" : " is-soon"}" data-tile="${photo.id}">
          ${open ? `<img class="dz-photo-thumb" alt="" src="${gallery()?.thumbUrl?.(photo, 400) || ""}" loading="lazy" />` : `<span class="dz-tile-icon" aria-hidden="true">${uiIcon("klodka")}</span>`}
          <strong class="dz-tile-name">${escapeHtml(open ? photo.title : "Zdjęcie do odkrycia")}</strong>
          ${open ? `<button type="button" class="dz-tile-button${selected ? " is-on" : ""}" data-pick="${photo.id}" aria-pressed="${selected}">${selected ? "Wisi" : "Powieś"}</button>` : ""}
        </article>`;
    };
    const empty = placed.obrazek === null;
    const opened = list.filter((photo) => ctx.photos.has(photo.id));
    sheet.body.innerHTML = `${back}<h3 class="dz-decor-title">Obrazek — zdjęcie z Galerii <small>(${opened.length} z ${list.length})</small></h3>
      <button type="button" class="dz-tile-button${empty ? " is-on" : ""}" data-pick-empty aria-pressed="${empty}">Pusto</button>
      <div class="dz-tiles">${opened.map(thumb).join("")}</div>
      <p class="dz-shop-note">Kolejne zdjęcia odblokowujesz w grach — zobaczysz je w Galerii.</p>`;
  }

  // Wybór ozdoby dla miejsca w pokoju: za granie i za piórka, Premium za Wypluffki, „Przywróć domyślne”.
  function decorPicker(slotId) {
    const entry = slotById(slotId);
    const ctx = context();
    const placed = resolvePlaced(profile().dziupla, ctx);
    const options = decorOptions(slotId, ctx, placed);
    // Przycisk ozdoby według stanu: stoi tu, „Postaw”, cena w piórkach albo Wypluffkach, „Wkrótce” albo pasek postępu.
    const button = (option) => {
      if (option.state === "wybrane")
        return `<button type="button" class="dz-tile-button is-on" data-pick="${option.id}" aria-pressed="true">Stoi tu</button>`;
      if (option.state === "masz")
        return `<button type="button" class="dz-tile-button" data-pick="${option.id}" aria-pressed="false" aria-label="Postaw: ${escapeHtml(option.label)}">Postaw</button>`;
      if (option.state === "piorka")
        return `<button type="button" class="dz-tile-button is-buy" data-buy-decor="${option.id}" aria-label="Kup: ${escapeHtml(option.label)} za ${option.price} piórek">${uiIcon("piorko", { inline: true })} ${number.format(option.price)}</button>`;
      if (option.state === "premium")
        return `<button type="button" class="dz-tile-button is-buy" data-buy-premium="${option.id}" aria-label="Kup: ${escapeHtml(option.label)} za ${option.price} Wypluffków">${WYPLUFFKA_SVG} ${number.format(option.price)}</button>`;
      if (option.state === "wkrotce") return `<button type="button" class="dz-tile-button" disabled>Wkrótce</button>`;
      return `<span class="dz-decor-progress" role="img" aria-label="Postęp ${Math.round(option.share * 100)}%"><span style="transform:scaleX(${option.share})"></span></span>`;
    };
    // Kafelek ozdoby (Premium ze złotą ramką, „Wkrótce” bez rysunku).
    const tile = (option) => `<article class="dz-tile${option.premium ? " is-legendarny" : ""}${
      option.state === "wkrotce" ? " is-soon" : ""
    }" data-tile="${option.id}">
        ${option.state === "wkrotce" ? `<span class="dz-tile-soon">Wkrótce</span>` : ""}
        <strong class="dz-tile-name">${option.state === "zablokowane" ? `${uiIcon("klodka", { inline: true })} ` : ""}${escapeHtml(option.label)}</strong>
        <small class="dz-tile-rarity">${escapeHtml(option.text)}</small>
        ${button(option)}
      </article>`;
    const free = options.filter((option) => !option.premium);
    const premium = options.filter((option) => option.premium);
    const empty = entry?.empty && placed[slotId] === null;
    sheet.body.innerHTML = `${back}<h3 class="dz-decor-title">${escapeHtml(entry?.label || slotId)}</h3>
      ${entry?.empty ? `<button type="button" class="dz-tile-button${empty ? " is-on" : ""}" data-pick-empty aria-pressed="${empty}">Pusto</button>` : ""}
      <section class="dz-shop-section"><h3>Za granie i za piórka</h3><div class="dz-tiles">${free.map(tile).join("")}</div></section>
      ${premium.length ? `<section class="dz-shop-section"><h3>Premium ${uiIcon("blysk", { inline: true })}</h3><div class="dz-tiles">${premium.map(tile).join("")}</div></section>` : ""}
      ${entry?.default ? `<button type="button" class="dz-topup-secondary" data-pick-default>Przywróć domyślne</button>` : ""}`;
  }

  // Pokazuje listę miejsc albo wybór dla jednego miejsca (półka, obrazek, ozdoba).
  function show(slotId) {
    if (!slotId) return showList();
    state.slot = slotId;
    if (/^polka-[1-5]$/.test(slotId)) plantPicker(slotId);
    else if (slotById(slotId)?.photo) photoPicker();
    else decorPicker(slotId);
    sheet.root.scrollTop = 0;
    sheet.body.querySelector("[data-decor-back]")?.focus({ preventScroll: true });
  }

  // Odświeża bieżący widok, zachowując przewinięcie i fokus na kafelku.
  function refresh() {
    const focusKey = document.activeElement?.closest?.("[data-tile]")?.dataset.tile;
    const scroll = sheet.root.scrollTop;
    if (state.slot) {
      if (/^polka-/.test(state.slot)) plantPicker(state.slot);
      else if (slotById(state.slot)?.photo) photoPicker();
      else decorPicker(state.slot);
    } else showList();
    sheet.root.scrollTop = scroll;
    if (focusKey) sheet.body.querySelector(`[data-tile="${focusKey}"] button`)?.focus({ preventScroll: true });
  }

  sheet.root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.place) show(target.dataset.place);
    else if (target.dataset.placeLocked) {
      store?.message?.(
        "Miejsce na półce",
        `${SHELF.extra.find((entry) => entry.slot === target.dataset.placeLocked)?.text || ""} — albo kup je za Wypluffki w Sowim Butiku (zakładka Dziupla).`,
        target,
      );
    } else if (target.hasAttribute("data-decor-back")) {
      const from = state.slot;
      showList();
      sheet.body.querySelector(`[data-place="${from}"]`)?.focus({ preventScroll: true });
    } else if (target.dataset.pick) {
      place(state.slot, target.dataset.pick);
      refresh();
    } else if (target.hasAttribute("data-pick-empty")) {
      place(state.slot, null);
      refresh();
    } else if (target.hasAttribute("data-pick-default")) {
      const def = slotById(state.slot)?.default;
      if (normalizeDziupla(profile().dziupla).placed[state.slot] !== def) place(state.slot, def);
      refresh();
    } else if (target.dataset.buyDecor) {
      const item = decorById(target.dataset.buyDecor);
      const feathers = academy()?.snapshot?.()?.feathers || 0;
      store?.confirm?.({
        title: "Kupić w Dekoratorze?",
        text: `${item.label} za ${number.format(item.feathers)} piórek (masz ${number.format(feathers)}).`,
        trigger: target,
        // Zakup ozdoby za piórka (dziennik zakupów w profilu); za mało piórek — komunikat.
        onConfirm: () => {
          const result = buyDecor(item.id, { cloud, academy: academy() });
          if (!result.ok) {
            store?.message?.(
              "Dekorator Dziupli",
              result.reason === "feathers"
                ? "Za mało piórek. Piórka zdobywasz za zadania dnia i tygodnia oraz osiągnięcia."
                : "Nie udało się kupić ozdoby.",
              target,
            );
            return;
          }
          onChange(item.slot);
          refresh();
        },
      });
    } else if (target.dataset.buyPremium) {
      store?.purchase?.(target.dataset.buyPremium, target, { onDone: refresh });
    }
  });
  window.addEventListener("sowie:academy-changed", onAcademy);

  show(slot);
  unsubscribe = cloud?.bank?.onWallet?.(() => !sheet.closed() && refresh());
  if (!slot) sheet.body.querySelector("[data-place]")?.focus({ preventScroll: true });
  return { root: sheet.root, close: sheet.close, show };
}
