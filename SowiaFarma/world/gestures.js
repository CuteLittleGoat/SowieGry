// Sowia Farma — gesty na planszy (Analiza 8, rozdz. 6.2–6.3): stuknięcie (leć i zrób), przytrzymanie (dymek
// z informacją o kafelku) i przeciąganie palcem / myszą po kafelkach (czynność na każdej grządce po drodze). Nie używa
// rozpoznawania „swipe” ze wspólnego silnika (szybkie przeciągnięcie po grządkach to też przeciąganie). Martwe strefy przy
// lewej i prawej krawędzi (systemowy gest „wstecz”) — jak w innych grach. Rozpoznawanie jest czystą logiką (`createGestureCore`
// — testy jednostkowe), a `bindGestures` podpina je do zdarzeń wskaźnika na elemencie.

export const GESTURE = Object.freeze({ tolerance: 10, holdMs: 450, deadZone: 16 });

/**
 * Rozpoznawanie: down / move / up / cancel / tick (czas w ms, położenie w px elementu). Wywołuje `onTap(p)`,
 * `onHold(p)`, `onDragStart(p)`, `onDrag(p)`, `onDragEnd(p)`.
 */
export function createGestureCore(handlers = {}, { width = Infinity } = {}) {
  let pointer = null;
  let size = width;
  const call = (name, point) => handlers[name]?.(point);
  return {
    setWidth(value) {
      size = value;
    },
    down(id, x, y, time) {
      if (pointer) return false;
      if (x < GESTURE.deadZone || x > size - GESTURE.deadZone) return false;
      pointer = { id, x0: x, y0: y, x, y, t0: time, state: "pending" };
      return true;
    },
    move(id, x, y) {
      if (!pointer || pointer.id !== id) return;
      pointer.x = x;
      pointer.y = y;
      const moved = Math.hypot(x - pointer.x0, y - pointer.y0);
      if (pointer.state === "pending" && moved >= GESTURE.tolerance) {
        pointer.state = "drag";
        call("onDragStart", { x: pointer.x0, y: pointer.y0 });
      }
      if (pointer.state === "drag") call("onDrag", { x, y });
    },
    tick(time) {
      if (pointer?.state === "pending" && time - pointer.t0 >= GESTURE.holdMs) {
        pointer.state = "hold";
        call("onHold", { x: pointer.x, y: pointer.y });
      }
    },
    up(id, x, y) {
      if (!pointer || pointer.id !== id) return;
      const state = pointer.state;
      const point = { x: x ?? pointer.x, y: y ?? pointer.y };
      pointer = null;
      if (state === "pending") call("onTap", point);
      else if (state === "drag") call("onDragEnd", point);
    },
    cancel(id) {
      if (!pointer || pointer.id !== id) return;
      const state = pointer.state;
      pointer = null;
      if (state === "drag") call("onDragEnd", null);
    },
    active: () => Boolean(pointer),
    dragging: () => pointer?.state === "drag",
  };
}

/** Podpina gesty do elementu (położenie w px względem elementu). → funkcja odpinająca. */
export function bindGestures(element, handlers) {
  const core = createGestureCore(handlers);
  const local = (event) => {
    const box = element.getBoundingClientRect();
    core.setWidth(box.width);
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const onDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = local(event);
    if (!core.down(event.pointerId, point.x, point.y, performance.now())) return;
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // syntetyczny wskaźnik (testy) — gest działa i bez przechwycenia
    }
    event.preventDefault();
  };
  const onMove = (event) => {
    const point = local(event);
    core.move(event.pointerId, point.x, point.y);
  };
  const onUp = (event) => {
    const point = local(event);
    core.up(event.pointerId, point.x, point.y);
  };
  const onCancel = (event) => core.cancel(event.pointerId);
  const block = (event) => event.preventDefault();
  const timer = setInterval(() => core.tick(performance.now()), 40);
  element.addEventListener("pointerdown", onDown);
  element.addEventListener("pointermove", onMove);
  element.addEventListener("pointerup", onUp);
  element.addEventListener("pointercancel", onCancel);
  element.addEventListener("contextmenu", block);
  return {
    core,
    unbind() {
      clearInterval(timer);
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onCancel);
      element.removeEventListener("contextmenu", block);
    },
  };
}
