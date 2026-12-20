// Sowia Farma — ruch Sówki po farmie (Analiza 8, rozdz. 6.2): stuknięcie = krótki przelot do kafelka (sowa lata, więc
// bez szukania drogi) i czynność po wylądowaniu; przeciągnięcie palcem = kolejka kafelków (Sówka leci za palcem
// i robi czynność na każdej grządce po drodze); klawiatura = krok na sąsiedni kafelek (z kolizjami). Czysta logika
// bez rysowania: `update(dt)` przesuwa Sówkę, `settle()` kończy wszystko od razu (testy na wolnych maszynach — nie
// czekają na klatki). Położenie w jednostkach świata: środek kafelka (x, y) to (x + 0,5, y + 0,5).

export const FLY_SPEED = 9; // kafelki na sekundę (przelot po stuknięciu)
export const DRAG_SPEED = 14; // szybciej w kolejce przeciągnięcia — palec jest daleko z przodu
export const WALK_SPEED = 5; // krok klawiaturą
// Najkrótszy i najdłuższy przelot po stuknięciu (s) — bliski kafelek nie „teleportuje”, daleki nie trwa za długo.
export const MIN_FLIGHT = 0.12;
export const MAX_FLIGHT = 0.7;

// Środek kafelka w jednostkach świata.
const center = (tile) => tile + 0.5;

// Ile ostatnich lądowań pamięta `trail()` (testy: Sówka nigdy nie ląduje na ścianie).
const TRAIL = 64;

// Sterowanie Sówką: przeloty, kolejka przeciągnięcia, kroki klawiaturą, ślad lądowań.
export function createOwlController({ x = 0, y = 0 } = {}) {
  const owl = { x: center(x), y: center(y), tx: x, ty: y, facing: 1, dir: "down", lift: 0 };
  let move = null;
  const queue = [];
  const trail = [];

  // Początek ruchu do kafelka: zwrot, czas przelotu (w granicach MIN_FLIGHT–MAX_FLIGHT) albo kroku.
  function start(target, { speed = FLY_SPEED, walk = false } = {}) {
    const dx = center(target.x) - owl.x;
    const dy = center(target.y) - owl.y;
    const distance = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.01) owl.facing = dx > 0 ? 1 : -1;
    const duration = walk
      ? Math.max(0.08, distance / WALK_SPEED)
      : Math.min(MAX_FLIGHT, Math.max(MIN_FLIGHT, distance / speed));
    move = { fromX: owl.x, fromY: owl.y, to: target, distance, duration, t: 0, walk, run: target.run || null };
  }

  // Lądowanie: Sówka na środku kafelka, ślad, czynność `run`, następny kafelek z kolejki.
  function arrive() {
    const done = move;
    move = null;
    owl.x = center(done.to.x);
    owl.y = center(done.to.y);
    owl.tx = done.to.x;
    owl.ty = done.to.y;
    owl.lift = 0;
    trail.push({ x: done.to.x, y: done.to.y });
    if (trail.length > TRAIL) trail.shift();
    done.run?.();
    if (!move && queue.length) start(queue.shift(), { speed: DRAG_SPEED });
  }

  return {
    state: () => ({ ...owl, mode: move ? (move.walk ? "walk" : "fly") : "idle", queued: queue.length }),
    /** Przelot do kafelka; `run` — czynność po wylądowaniu. Przerywa kolejkę przeciągnięcia. */
    flyTo(tx, ty, run = null) {
      queue.length = 0;
      start({ x: tx, y: ty, run });
    },
    /** Kolejny kafelek przeciągnięcia (bez powtórzeń z rzędu). */
    enqueue(tx, ty, run = null) {
      const last = queue[queue.length - 1] || move?.to || { x: owl.tx, y: owl.ty };
      if (last.x === tx && last.y === ty && !run) return false;
      if (!move) start({ x: tx, y: ty, run }, { speed: DRAG_SPEED });
      else queue.push({ x: tx, y: ty, run });
      return true;
    },
    /** Kafelek, na którym Sówka będzie po wszystkich lotach (koniec kolejki, cel lotu albo obecny kafelek). */
    tail() {
      const last = queue[queue.length - 1] || move?.to;
      return last ? { x: last.x, y: last.y } : { x: owl.tx, y: owl.ty };
    },
    /** Ostatnie lądowania (najwyżej 64) — do testów. */
    trail: () => trail.map((tile) => ({ ...tile })),
    /** Krok klawiaturą o (dx, dy), jeśli `canEnter(x, y)`. Kierunek zmienia się zawsze (Spacja działa „przed Sówką”). */
    walk(dx, dy, canEnter = () => true) {
      owl.dir = dy < 0 ? "up" : dy > 0 ? "down" : dx < 0 ? "left" : "right";
      if (dx) owl.facing = dx > 0 ? 1 : -1;
      if (move || queue.length) return false;
      const target = { x: owl.tx + dx, y: owl.ty + dy };
      if (!canEnter(target.x, target.y)) return false;
      start(target, { walk: true });
      return true;
    },
    /** Kafelek przed Sówką (kierunek ostatniego kroku). */
    ahead() {
      const step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[owl.dir];
      return { x: owl.tx + step[0], y: owl.ty + step[1] };
    },
    update(dt) {
      if (!move) return false;
      move.t += dt;
      const progress = Math.min(1, move.t / move.duration);
      const eased = move.walk ? progress : progress < 0.5 ? 2 * progress * progress : 1 - 2 * (1 - progress) ** 2;
      owl.x = move.fromX + (center(move.to.x) - move.fromX) * eased;
      owl.y = move.fromY + (center(move.to.y) - move.fromY) * eased;
      // Wznoszenie w locie (łuk): wyżej przy dłuższym przelocie; krok klawiaturą — po ziemi.
      owl.lift = move.walk ? 0 : Math.sin(Math.PI * progress) * Math.min(0.7, 0.15 + move.distance * 0.12);
      if (progress >= 1) arrive();
      return true;
    },
    busy: () => Boolean(move) || queue.length > 0,
    /** Koniec wszystkich lotów od razu (z czynnościami po kolei) — haki testowe i pomijanie animacji. */
    settle() {
      for (let guard = 0; guard < 500 && move; guard += 1) arrive();
    },
    /** Przeniesienie bez lotu (np. powrót przed dom po śnie). */
    warp(tx, ty) {
      move = null;
      queue.length = 0;
      Object.assign(owl, { x: center(tx), y: center(ty), tx, ty, lift: 0 });
    },
    clear() {
      queue.length = 0;
    },
    /** Zwrot w lewo (−1) albo w prawo (1) bez ruchu — np. atak w kopalni (etap K4). */
    face(direction) {
      owl.facing = direction < 0 ? -1 : 1;
    },
    queued: () => queue.map((item) => ({ x: item.x, y: item.y })),
  };
}
