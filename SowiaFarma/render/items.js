// Sowia Farma — obrazki ekwipunku z pamięci (etap F6): ikony przedmiotów (plecak, skrzynia, pasek, sklepy, targ)
// i narzędzi paska, a od etapu L5 też ćmy Albumu ciem (render/art/moths.js), rysowane raz do małych płócien
// (render/art/items.js) i zapamiętane po kluczu i rozmiarze — jak rośliny w render/crops.js. Rośliny bez rysunku F3
// (szklarnia, dom) biorą obrazek z painter-a roślin: plon i kwiat — cała roślina (etap 4), sadzonka — młoda roślina
// (etap 2; domowa w doniczce), nasiona — w okienku torebki.
import { drawClothing } from "./art/laundry.js";
import { itemInfo } from "../data/items.js";
import { CROP_BOX } from "./crops.js";
import { paintBagIcon, paintItemIcon, paintQualityBadge, paintToolIcon } from "./art/items.js";
import { LINE, ell } from "./art/kit.js";
import { weatherIcon } from "./interior.js";
import { paintGearIcon } from "./art/outfits.js";
import { drawSymbol } from "./art/mine.js";
import { drawForestMoth } from "./art/moths.js";

// Tło ikony pogody (HUD, prognoza): kółko w kolorze nieba danej pogody — białe chmury i mgła są wtedy widoczne
// także na jasnym przycisku.
export const WEATHER_SKY = Object.freeze({
  slonce: "#cdeefa",
  pochmurno: "#b9d3e6",
  deszcz: "#9fb7d6",
  burza: "#8b93b8",
  mgla: "#aab4c4",
  wiatr: "#9fd0e6",
  upal: "#ffd9b3",
  tecza: "#cdeefa",
  snieg: "#c3d4ea",
});

/** Ikona pogody w kwadracie jednostkowym: kółko nieba i rysunek pogody (ten sam co w oknie i telewizorze). */
export function paintWeatherBadge(context, weather) {
  ell(context, 0.5, 0.5, 0.46, 0.46, WEATHER_SKY[weather] || WEATHER_SKY.slonce, LINE * 0.7);
  weatherIcon(context, weather, 0.5, 0.46, 0.27);
}

/**
 * Painter ikon: `crops` — painter roślin (createCropPainter), `createCanvas(w, h)` — nowe płótno (w testach — atrapa).
 * Płótna mają `px` × `px` pikseli urządzenia; skala CSS ustawia wywołujący (ui/).
 */
export function createItemPainter({
  crops,
  createCanvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height }),
  limit = 300,
} = {}) {
  const cache = new Map();
  let drawn = 0;

  // Obrazek z pamięci (klucz i gęstość); brak — rysuje go `paint` i zapamiętuje.
  function remember(key, px, paint) {
    const size = Math.max(8, Math.round(px));
    const id = `${key}|${size}`;
    let canvas = cache.get(id);
    if (!canvas) {
      if (cache.size >= limit) cache.clear();
      canvas = createCanvas(size, size);
      const context = canvas.getContext("2d");
      context.save();
      context.scale(size, size);
      paint(context, size);
      context.restore();
      cache.set(id, canvas);
      drawn += 1;
    }
    return canvas;
  }

  /**
   * Obrazek rośliny z painter-a roślin: `cx` — środek, `ground` — linia ziemi (dno doniczki) w kwadracie jednostkowym,
   * `unit` — kafelek rośliny w ułamku ikony (to, co wystaje poza ikonę, się obcina).
   */
  function plantInto(context, size, plantId, stage, cx, ground, unit) {
    if (!crops) return;
    const source = crops.canvasFor(plantId, stage, unit * size);
    const width = source.width / size;
    const height = source.height / size;
    context.drawImage(source, cx - width / 2, ground + CROP_BOX.base * unit - height, width, height);
  }

  return {
    /** Ikona przedmiotu `key` (klucz z plecaka) — płótno `px` × `px`. */
    canvasFor(key, px) {
      return remember(`item:${key}`, px, (context, size) => {
        const info = itemInfo(key);
        if (paintItemIcon(context, info)) return;
        if (!info.plant) {
          // Nieznany przedmiot — kółko, żeby miejsce nie było puste.
          context.beginPath();
          context.arc(0.5, 0.5, 0.22, 0, Math.PI * 2);
          context.fillStyle = "#c9c3d3";
          context.fill();
          return;
        }
        // Sadzonka roślinki-zwierzątka (etap 4, Z1; klucz `nasiona:`) — jak sadzonka: młoda roślina (etap 2).
        const seedling = info.kind === "sadzonka" || (info.kind === "nasiona" && info.plant.category === "zagroda");
        if (seedling) plantInto(context, size, info.id, 2, 0.5, 0.94, 0.95);
        else if (info.kind === "nasiona") plantInto(context, size, info.id, 4, 0.5, 0.74, 0.3);
        else {
          plantInto(context, size, info.id, 4, 0.5, 0.92, 0.62);
          paintQualityBadge(context, info.quality);
        }
      });
    },
    /** Ikona narzędzia paska (poziom 0–4, `premiumId` — narzędzie za Wypluffki). */
    toolCanvas(tool, level, premiumId, px) {
      return remember(`tool:${tool}:${level}:${premiumId || ""}`, px, (context) =>
        paintToolIcon(context, tool, level, premiumId),
      );
    },
    /** Ikona rzeczy kopalni (broń, druga ręka, strój, amulet, mikstura — Skrzynia górnicza, etap K3). */
    gearCanvas(id, px) {
      return remember(`gear:${id}`, px, (context) => {
        context.scale(1 / 128, 1 / 128);
        paintGearIcon(context, id);
      });
    },
    /** Znak skrzyni-zagadki (arkusz zagadki — etap K5): taki sam jak na rysunku na ścianie w kopalni. */
    symbolCanvas(symbol, px) {
      return remember(`znak:${symbol}`, px, (context) => drawSymbol(context, 0.5, 0.46, symbol, 0.3));
    },
    /** Rzecz do prania (Pralnia pod Bąbelkiem, etap 4 — PR3): znaczek w arkuszu kosza. */
    clothesCanvas(id, px) {
      return remember(`ubranie:${id}`, px, (context) => drawClothing(context, id, 0.5, 0.5, 0.86));
    },
    /** Ćma z Albumu ciem (Las za farmą, L5): `silhouette` — szara sylwetka ćmy, której jeszcze nie ma w albumie. */
    mothCanvas(id, px, silhouette = false) {
      return remember(`cma:${id}:${silhouette ? 1 : 0}`, px, (context) =>
        drawForestMoth(context, 0.5, 0.55, id, { size: 0.92, silhouette }),
      );
    },
    /** Ikona pogody (HUD, prognoza) — etap F7. */
    weatherCanvas(weather, px) {
      return remember(`weather:${weather}`, px, (context) => paintWeatherBadge(context, weather));
    },
    /** Ikona plecaka; `warn` — "ok", "prawie" albo "pelny" (pełny — wystające plony). */
    bagCanvas(warn, px) {
      return remember(`bag:${warn === "pelny" ? "pelny" : "ok"}`, px, (context) => paintBagIcon(context, warn));
    },
    clear() {
      cache.clear();
    },
    stats: () => ({ drawn, size: cache.size }),
  };
}
