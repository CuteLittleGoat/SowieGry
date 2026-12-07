// Sowia Farma — portrety przyjaciół do arkuszy (etap 3, P2; Analiza 9, rozdz. 10.5): te same rysunki co na ulicy
// Sowiogrodu (render/town.js — koza Klementyna, sowy w kolorach gatunków, Koza Bogna w fartuchu, humbak Henio w wodzie;
// kózki z tablicy zamówień — z atlasu Sowiego Świata, `kozka-<id>`), narysowane raz na małe płótno z pamięci
// (kwadrat `px` pikseli) i pokazywane w arkuszu jako <img> (ui/icons.js, `iconElement`).
import { FRIENDS } from "../data/friends.js";
import { forgeApron } from "./art/mine.js";
import { drawVisitor } from "./art/visitors.js";
import { npcGoat, npcOwl, npcWhale } from "./town.js";

// Pudełko portretu w jednostkach świata (kafelkach): postać stoi stopami w (BOX / 2, FEET).
const BOX = 1.45;
const FEET = 1.32;
// Henio jest szerszy — osobne pudełko (linia wody w WHALE_Y).
const WHALE_BOX = 2.3;
const WHALE_Y = 1.5;

const cache = new Map();

/**
 * Rysuje portret osoby `id` na kontekście w jednostkach pudełka (już przeskalowanym): sowa, koza, humbak albo kózka
 * z atlasu (gdy atlas jeszcze niegotowy — koza z rysunku ulicy w chustce koloru kózki).
 */
export function paintPortrait(context, id, atlas = null) {
  const friend = FRIENDS[id];
  if (!friend) return false;
  const cx = BOX / 2;
  if (friend.species === "humbak") {
    npcWhale(context, WHALE_BOX / 2 + 0.05, WHALE_Y);
    return true;
  }
  if (friend.species === "kozka") {
    if (atlas?.ready?.() && atlas.draw(context, `kozka-${id}`, cx, FEET + 0.02, { width: 1.25 })) return true;
    npcGoat(context, cx, FEET, { apron: null, scarf: "#f4c542" });
    return false;
  }
  // Wędrowni goście (P5a) — te same rysunki co na Placu wędrowców.
  if (friend.visitor) {
    drawVisitor(context, id, cx, FEET);
    return true;
  }
  if (id === "bogna") {
    npcGoat(context, cx, FEET, { apron: null, scarf: "#e8465a" });
    forgeApron(context, cx, FEET);
    return true;
  }
  if (friend.species === "koza") npcGoat(context, cx, FEET);
  else npcOwl(context, cx, FEET, friend.species);
  return true;
}

/**
 * Płótno z portretem `id` (kwadrat `px` × `px`, z pamięci). Kózki z atlasu trafiają do pamięci dopiero, gdy atlas jest
 * gotowy (wcześniej — zastępczy rysunek, rysowany od nowa przy następnym otwarciu arkusza).
 */
export function portraitCanvas(id, px, { atlas = null, createCanvas } = {}) {
  const size = Math.max(16, Math.round(px));
  const key = `${id}|${size}`;
  if (cache.has(key)) return cache.get(key);
  const make = createCanvas || ((w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }));
  const canvas = make(size, size);
  const context = canvas.getContext("2d");
  const box = FRIENDS[id]?.species === "humbak" ? WHALE_BOX : BOX;
  context.setTransform(size / box, 0, 0, size / box, 0, 0);
  const final = paintPortrait(context, id, atlas);
  if (final) {
    if (cache.size > 64) cache.clear();
    cache.set(key, canvas);
  }
  return canvas;
}
