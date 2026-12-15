// Sowia Farma — Pralnia pod Bąbelkiem w każdej klatce (etap 4, PR3 — Analiza 10, rozdz. 7.2): to, co zmienia się
// z zapisem i z czasem — kosze na ladzie (rzeczy na wierzchu, karteczka z terminem, złożone pranie ze znaczkiem
// „gotowe”), balia albo pralki (piana i bańki w trakcie prania, kółko postępu, mokre pranie ze znaczkiem „gotowe”) i
// pranie na sznurkach (kołysze się; kółko postępu, w deszcz i śnieg kropelka — nie schnie, aż przestanie padać),
// porwana skarpetka (PR4), suszarka z praniem w środku (PR5), sowy-roboty (PR6) i deszcz albo śnieg nad podwórkiem
// (uwaga właściciela z 2026-12-15). Nieruchome tło pralni rysuje
// render/interior.js (`drawLaundryRoom`) do płótna z pamięci. Jednostki świata: 1 = kafelek.
import { WASHER_X, counterSpot } from "../data/scenes.js";
import { ROBOTS } from "../data/laundry.js";
import {
  basketPlace,
  dryerOf,
  hasRobot,
  laundryOf,
  lineDries,
  lineSeconds,
  robotState,
  robotsBusy,
  sockOf,
  washerOf,
} from "../sim/laundry.js";
import {
  drawBasket,
  drawClothing,
  drawDryer,
  drawRobot,
  drawTub,
  drawWasher,
  progressRing,
  readyBadge,
} from "./art/laundry.js";
import { ell, LINE, shadow, star, stroke } from "./art/kit.js";

// Karteczka kosza: na czas — zielona, ostatni dzień — żółta, po terminie — różowa.
const TAG = Object.freeze({ czas: "#c8f0c0", dzis: "#fff1a8", po: "#ffc2d1" });

/** Kolor karteczki kosza dnia `day`. */
export const basketTag = (basket, day) => (day > basket.due ? TAG.po : day === basket.due ? TAG.dzis : TAG.czas);

// Opady nad podwórkiem pralni (2026-12-15): pogoda dnia → "deszcz" (kreski) albo "snieg" (płatki).
const FALL = Object.freeze({ deszcz: "deszcz", burza: "deszcz", snieg: "snieg" });

/** Liczba 0–1 z (i, k) — stałe miejsca kropli i płatków (bez losowania w klatce). */
const spread = (index, salt) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * Deszcz (ukośne kreski) albo śnieg (białe płatki z konturem) nad podwórkiem pralni `scene` w chwili `time` (0 — bez
 * ruchu, krople w stałych miejscach). Inna pogoda — nic.
 */
export function drawYardFall(context, scene, weather, time = 0) {
  const fall = FALL[weather];
  if (!fall) return;
  const x0 = scene.yard + 0.15;
  const width = scene.w - scene.yard - 0.3;
  const height = scene.h - 1;
  const snow = fall === "snieg";
  const count = snow ? 26 : 34;
  for (let index = 0; index < count; index += 1) {
    const speed = snow ? 0.55 + spread(index, 3) * 0.3 : 3.2 + spread(index, 3) * 1.2;
    const y = (spread(index, 2) * height + time * speed) % height;
    const sway = snow && time ? Math.sin(time * 1.6 + index) * 0.12 : 0;
    const x = x0 + ((spread(index, 1) * width - (snow ? 0 : y * 0.12) + width) % width) + sway;
    if (snow) ell(context, x, y, 0.05, 0.05, "#ffffff", LINE * 0.4);
    else
      stroke(
        context,
        [
          [x, y],
          [x - 0.05, y + 0.3],
        ],
        "rgba(127, 208, 240, 0.85)",
        0.03,
      );
  }
}

/** Czy w pralni coś się rusza (pranie, suszenie, znaczki „gotowe”, opady nad podwórkiem) — wtedy gra rysuje ją kilka
 * razy na sekundę. */
export function laundryAnimated(state) {
  const laundry = state.pralnia;
  if (!laundry?.machines) return false;
  const busy = Object.values(laundry.machines).some((slots) => (slots || []).some(Boolean));
  return (
    busy ||
    Boolean(FALL[state.weather?.today]) ||
    Boolean(sockOf(state)) ||
    robotsBusy(state) ||
    (laundry.baskets || []).some((basket) => basket.stage === "gotowe")
  );
}

/** Kosze, balia (pralki) i sznurek pralni `scene` w chwili `time` (sekundy gry; 0 — bez ruchu). */
export function drawLaundryActors(context, scene, state, time = 0) {
  const laundry = laundryOf(state);
  // Kosze na ladzie — każdy na swoim miejscu (kolejność koszy w zapisie); kosz w pralce albo na sznurku zostawia
  // puste miejsce.
  laundry.baskets.forEach((basket, index) => {
    if (index >= scene.spots || basketPlace(state, basket.id)) return;
    const [cx, bottom] = counterSpot(index);
    const ready = basket.stage === "gotowe" || basket.stage === "suche";
    drawBasket(context, cx, bottom, 0.78, {
      items: basket.items,
      tag: basketTag(basket, state.day),
      ready,
      big: basket.big,
    });
    if (basket.stage === "mokre") ell(context, cx + 0.3, bottom - 0.55, 0.05, 0.07, "#7fd0f0", LINE * 0.5);
    if (basket.stage === "gotowe") readyBadge(context, cx, bottom - 0.95, time);
  });
  // Balia albo pralki pod tylną ścianą.
  const washer = washerOf(state);
  const level = state.levels?.pralka || 0;
  laundry.machines.pralka.forEach((slot, index) => {
    const x = WASHER_X[index];
    if (x === undefined) return;
    const basket = slot ? laundry.baskets.find((entry) => entry.id === slot.basket) : null;
    const washing = basket?.stage === "pranie";
    if (level > 0) drawWasher(context, x, scene.walls, level, { washing, time });
    else drawTub(context, x, scene.walls, { washing, time });
    if (washing) progressRing(context, x + 0.5, scene.walls - 1.45, 0.2, 1 - (slot.left || 0) / washer.seconds);
    else if (basket?.stage === "mokre") {
      drawClothing(context, basket.items[0], x + 0.3, scene.walls + 0.05, 0.42, { angle: -0.4, wet: true });
      readyBadge(context, x + 0.5, scene.walls - 1.45, time);
    }
  });
  // Pranie na sznurkach (2 rzeczy kosza na miejscu, kołysze się na wietrze): miejsca 0 … długość − 1 — pierwszy
  // sznurek, dalej drugi. W deszcz i śnieg nad praniem kropelka (nie schnie), inaczej kółko postępu.
  const seconds = lineSeconds(state.weather?.today);
  const dries = lineDries(state);
  const lines = scene.objects.filter((object) => object.kind === "line");
  const length = lines[0]?.w || 3;
  laundry.machines.sznurek.forEach((slot, index) => {
    if (!slot) return;
    const basket = laundry.baskets.find((entry) => entry.id === slot.basket);
    const line = lines.find((object) => object.line === Math.floor(index / length));
    if (!basket || !line) return;
    const at = index % length;
    const cx = line.x + at + 0.5;
    const rope = line.y + 0.12 + 0.06 * Math.sin(((at + 0.5) / length) * Math.PI);
    basket.items.slice(0, 2).forEach((id, piece) => {
      const swing = time ? Math.sin(time * 2.2 + index + piece) * 0.08 : 0;
      drawClothing(context, id, cx + (piece - 0.5) * 0.42, rope + 0.24, 0.42, { angle: swing, wet: slot.left !== 0 });
      ell(context, cx + (piece - 0.5) * 0.42, rope + 0.02, 0.035, 0.05, "#d9a86c", LINE * 0.5);
    });
    if (slot.left === null || !dries) ell(context, cx, rope - 0.42, 0.08, 0.11, "#7fd0f0", LINE * 0.7);
    else if (seconds) progressRing(context, cx, rope - 0.42, 0.18, 1 - slot.left / seconds);
  });
  // Porwana skarpetka (PR4) na trawie podwórka — kołysze się na wietrze, obok migają gwiazdki (stuknij — wraca).
  const sock = sockOf(state);
  if (sock) {
    const wobble = time ? Math.sin(time * 3) * 0.18 : 0;
    shadow(context, sock.x + 0.5, sock.y + 0.88, 0.2, 0.05);
    drawClothing(context, "skarpetki", sock.x + 0.5, sock.y + 0.55, 0.55, { angle: 0.6 + wobble, single: true });
    const twinkle = time ? 0.7 + Math.abs(Math.sin(time * 4)) * 0.4 : 1;
    star(context, sock.x + 0.84, sock.y + 0.22, 0.09 * twinkle, 4, 0.42, "#fff1a8", LINE * 0.5);
    star(context, sock.x + 0.16, sock.y + 0.32, 0.065 * twinkle, 4, 0.42, "#fff1a8", LINE * 0.5);
  }
  // Sowy-roboty (PR6) na swoich kafelkach: śpią, pracują albo stoją zacięte.
  for (const object of scene.objects)
    if (object.kind === "robot" && hasRobot(state, object.robot))
      drawRobot(context, object.x, object.y, ROBOTS[object.robot], { mode: robotState(state, object.robot), time });
  // Suszarka (PR5): rysunek z praniem w środku i kółka postępu nad nią (Szafa suszarnicza — dwa, nad każdą szybką).
  const dryer = dryerOf(state);
  const dryerObject = scene.objects.find((object) => object.kind === "dryer");
  if (dryer && dryerObject) {
    const level = state.levels?.suszarka || 0;
    const loads = laundry.machines.suszarka.map((slot) => {
      const basket = slot?.left ? laundry.baskets.find((entry) => entry.id === slot.basket) : null;
      return basket?.items[0] || null;
    });
    drawDryer(context, dryerObject.x, scene.walls, level, { loads, time });
    laundry.machines.suszarka.forEach((slot, index) => {
      if (slot?.left)
        progressRing(
          context,
          dryerObject.x + (dryer.spots > 1 ? 0.29 + index * 0.42 : 0.5),
          scene.walls - (level >= 2 ? 1.08 : 0.75),
          0.16,
          1 - slot.left / dryer.seconds,
        );
    });
  }
  // Deszcz albo śnieg nad podwórkiem (2026-12-15) — na wierzchu prania i słupków.
  drawYardFall(context, scene, state.weather?.today, time);
}
