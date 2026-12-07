// Atlas grafik — przybory do rysowania podglądów: atlasy grafik Sowiego Świata (te same co w grach), obrazki SVG
// z tekstu i dopasowanie rysunku do okienka podglądu. Wszystkie podglądy rysuje kod gier — atlas nie ma własnych
// kopii grafik, więc po zmianie rysunku w grze od razu pokazuje nowy wygląd.
import { createAtlas } from "../shared/engine/sprites.js";
import { SPRITES, SVG_BASE } from "../shared/world/catalog.js";
import { speciesById, speciesTransform } from "../shared/world/species.js";

const PIXELS_PER_UNIT = 220;
const atlases = new Map();
const images = new Map();

/** Atlas z katalogu `catalog` (budowany raz; `name` — klucz pamięci, `transform` — np. kolory gatunku sowy). */
export async function atlasOf(name, catalog = SPRITES, transform = null) {
  if (!atlases.has(name)) {
    const atlas = createAtlas({ catalog, baseUrl: SVG_BASE, transform });
    atlases.set(
      name,
      atlas.build(PIXELS_PER_UNIT).then(() => atlas),
    );
  }
  return atlases.get(name);
}

/** Wspólny atlas Sowiego Świata (Sówka, kózki, Pracu, Amic, liście…). */
export const worldAtlas = () => atlasOf("swiat");

/** Atlas Sówki w kolorach gatunku z Sowiego Butiku. */
export const speciesAtlas = (id) => atlasOf(`gatunek:${id}`, SPRITES, speciesTransform(speciesById(id)));

/** Obrazek z tekstu SVG (pamiętany). */
export function svgImage(text) {
  if (!images.has(text)) {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
    images.set(
      text,
      image.decode().then(() => image),
    );
  }
  return images.get(text);
}

/** Rysuje SVG (tekst) dopasowany do okienka w×h z marginesem `pad`. */
export async function drawSvg(context, text, w, h, { pad = 10, color = null } = {}) {
  // Rysunki w kodzie to SVG do wstawienia w stronę — jako obrazek potrzebują przestrzeni nazw i wymiarów.
  const box = /viewBox="([\d.\s-]+)"/.exec(text)?.[1].trim().split(/\s+/).map(Number) || [0, 0, 100, 100];
  const [iw, ih] = [box[2], box[3]];
  let svg = text.replace(/^\s*<svg\b/, "<svg").replace(/\sclass="[^"]*"/, "");
  if (!svg.includes("xmlns=")) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  if (!/<svg[^>]*\swidth=/.test(svg)) svg = svg.replace("<svg", `<svg width="${iw}" height="${ih}"`);
  if (color) svg = svg.replace("<svg", `<svg color="${color}"`);
  const image = await svgImage(svg);
  const scale = Math.min((w - pad * 2) / iw, (h - pad * 2) / ih);
  context.drawImage(image, (w - iw * scale) / 2, (h - ih * scale) / 2, iw * scale, ih * scale);
}

/**
 * Rysuje grafikę z atlasu na środku okienka (w×h), jak największą z marginesem `pad`.
 * `options` przechodzi do atlas.draw (np. flipX).
 */
export function drawSprite(context, atlas, name, w, h, { pad = 10, catalog = SPRITES, ...options } = {}) {
  const sprite = catalog[name];
  const [sw, sh] = sprite.size;
  const [ax, ay] = sprite.anchor || [0.5, 0.5];
  const scale = Math.min((w - pad * 2) / sw, (h - pad * 2) / sh);
  const x0 = (w - sw * scale) / 2;
  const y0 = (h - sh * scale) / 2;
  context.save();
  context.translate(x0 + ax * sw * scale, y0 + ay * sh * scale);
  context.scale(scale, scale);
  atlas.draw(context, name, 0, 0, options);
  context.restore();
}

/**
 * Rysuje w jednostkach (np. kafelka Farmy): `unit` pikseli na jednostkę, (x, y) — punkt (0, 0) w pikselach.
 */
export function inUnits(context, x, y, unit, draw) {
  context.save();
  context.translate(x, y);
  context.scale(unit, unit);
  const result = draw();
  context.restore();
  return result;
}

/** Wypełnia tło okienka kolorem (np. trawa pod kafelkiem Farmy). */
export function fill(context, w, h, color) {
  context.fillStyle = color;
  context.fillRect(0, 0, w, h);
}

/** Wpis atlasu: skrót do budowania list w sekcjach. */
export const item = (key, name, what, when, games, draw, extra = {}) => ({
  key,
  name,
  what,
  when,
  games,
  draw,
  ...extra,
});

/**
 * Płótno poza stroną z widokiem Sowiego Silnika (jednostki świata) — dla scen rysowanych prawdziwym rendererem gry.
 * Zwraca { canvas, view }; po narysowaniu sceny: `copy(context, canvas, w, h)`.
 */
export async function offscreenView(w, h, minWorld) {
  const { createView } = await import("../shared/engine/view.js");
  const canvas = document.createElement("canvas");
  const view = createView({ canvas, minWorld, getSize: () => ({ width: w, height: h }), getDpr: () => 2 });
  view.resize();
  return { canvas, view };
}

/** Kopiuje płótno sceny do okienka podglądu. */
export function copy(context, canvas, w, h) {
  context.drawImage(canvas, 0, 0, w, h);
}

/**
 * Kopiuje wycinek płótna sceny (`region` = [x, y, szerokość, wysokość] w pikselach CSS, płótno o gęstości `ratio`)
 * na środek okienka w×h, z zachowaniem proporcji.
 */
export function copyRegion(context, canvas, [x, y, width, height], w, h, ratio = 2) {
  const scale = Math.min(w / width, h / height);
  const dw = width * scale;
  const dh = height * scale;
  context.drawImage(canvas, x * ratio, y * ratio, width * ratio, height * ratio, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/**
 * Płótno na chwilę wstawione do strony (poza ekranem) w pudełku w×h — dla rendererów, które mierzą płótno albo jego
 * rodzica z układu strony (Sowie Ogrody, Łącz i Hoduj). Zwraca { canvas, remove }.
 */
export function pageCanvas(w, h) {
  const box = document.createElement("div");
  box.style.cssText = `position:fixed;left:-10000px;top:0;width:${w}px;height:${h}px`;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = `display:block;width:${w}px;height:${h}px`;
  box.append(canvas);
  document.body.append(box);
  return { canvas, remove: () => box.remove() };
}
