// Sowi Pupil — dotykanie zwierzątka (Analiza 17, rozdz. 3.4): palec przesuwany po zwierzątku głaszcze (albo myje, gdy
// trwa kąpiel), samo stuknięcie liczy się jak jedno głaśnięcie, a dwa szybkie — proszą o popisową animację. Liczy drogę
// palca, więc wynik nie zależy od liczby zdarzeń ani od wielkości ekranu. Klawiatura: Enter i spacja jak stuknięcie.

// Tyle jednostek rysunku (pudełko 240) ma jedno głaśnięcie.
export const STROKE = 46;
const TAP_MS = 350;

/** Licznik drogi: `move(x, y)` → ile całych głaśnięć przybyło. Czysty, bez strony. */
export function createStrokeMeter(length = STROKE) {
  let last = null;
  let left = 0;
  return {
    start(x, y) {
      last = [x, y];
      left = 0;
    },
    move(x, y) {
      if (!last) return 0;
      // Skok większy niż pół zwierzątka to zgubiony palec, a nie głaskanie.
      const step = Math.min(length * 2.5, Math.hypot(x - last[0], y - last[1]));
      last = [x, y];
      left += step;
      const whole = Math.floor(left / length);
      left -= whole * length;
      return whole;
    },
    stop() {
      last = null;
    },
  };
}

/**
 * Podpina dotyk do elementu ze zwierzątkiem. `unit()` — piksele na jednostkę rysunku, `placeAt(x, y)` — miejsce pod
 * palcem ("" — zwierzątko, ale nie ulubione miejsca; null — obok). Zdarzenia: `onDown(miejsce)`, `onStroke(miejsce,
 * ile, zdarzenie)`, `onMove(zdarzenie)`, `onUp()`, `onDouble()`.
 */
export function bindTouch(
  node,
  { unit, placeAt, onDown, onStroke, onMove, onUp, onDouble, now = () => performance.now() },
) {
  const meter = createStrokeMeter();
  let pointer = null;
  let place = "";
  let stroked = 0;
  let downAt = 0;
  let lastTap = -1e9;

  function down(event) {
    if (pointer !== null) return;
    const hit = placeAt(event.clientX, event.clientY);
    if (hit === null) return;
    pointer = event.pointerId;
    try {
      node.setPointerCapture?.(pointer);
    } catch {
      // zdarzenie sztuczne (testy) — bez przechwytywania
    }
    event.preventDefault();
    place = hit;
    stroked = 0;
    downAt = now();
    meter.start(event.clientX / unit(), event.clientY / unit());
    onDown(place);
  }
  function move(event) {
    if (event.pointerId !== pointer) return;
    const hit = placeAt(event.clientX, event.clientY);
    // Poza zwierzątkiem palec nadal prowadzi wzrok, ale nie głaszcze.
    const count = meter.move(event.clientX / unit(), event.clientY / unit());
    onMove(event);
    if (hit === null) return;
    place = hit || place;
    if (count) {
      stroked += count;
      onStroke(place, count, event);
    }
  }
  function up(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    meter.stop();
    const time = now();
    if (event.type === "pointerup" && !stroked && time - downAt < TAP_MS) {
      onStroke(place, 1, event);
      if (time - lastTap < TAP_MS + 100) {
        lastTap = -1e9;
        onDouble();
      } else lastTap = time;
    }
    onUp();
  }
  function key(event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onDown("");
    onStroke("", 1, null);
    onUp();
  }
  node.addEventListener("pointerdown", down);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", up);
  node.addEventListener("pointercancel", up);
  node.addEventListener("keydown", key);
}
