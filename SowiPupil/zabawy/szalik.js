// Sowi Pupil — „Przeciąganie szalika” (Kózka, od Podlotka): kółko zwęża się w rytmie do pierścienia, a stuknięcie
// w dobrej chwili ciągnie szalik w naszą stronę. Kózka i tak wygrywa na końcu. Wynik: równe pociągnięcia z dwudziestu.
import { blob, inkOval, line, shape } from "../zwierzak/rysunek.js";
import { group, move, plural } from "./rysuj.js";

const BEATS = 20;
const EVERY = 1.25;
const WINDOW = 0.2;
const RING = { x: 200, y: 96 };

export function createScarf(pole) {
  group(
    pole.tyl,
    `${blob("M-600 256 H1000 V700 H-600 Z", "#a5dc8c")}${line("M40 290 q6 -10 12 0 M330 300 q6 -10 12 0 M150 420 q6 -10 12 0 M260 416 q6 -10 12 0", 3, "#6fbf5a")}${line("M200 330 V410", 4, "#ffffff")}${line("M200 330 V410", 1.6, "#6fbf5a")}`,
  );
  const scarf = group(pole.przod);
  const ring = group(pole.przod);
  ring.innerHTML = `${inkOval(0, 0, 30, 30, "#ffffff", 4)}<path d="M0 14 C-14 4 -13 -8 -6 -8 C-2 -8 0 -4 0 -3 C0 -4 2 -8 6 -8 C13 -8 14 4 0 14 Z" fill="#ff6f91"/>`;
  move(ring, RING.x, RING.y);
  const halo = group(pole.przod, '<circle r="30" fill="none" stroke="#ff6f91" stroke-width="7"/>');
  let beat = 0;
  let clock = -1.6;
  let hits = 0;
  let pull = 0;
  let shownPull = 0;
  let judged = false;
  let ending = 0;
  pole.zwierzak.place({ x: 118, y: 396, scale: 0.86 });
  pole.wynik(`0 z ${BEATS}`);

  function draw() {
    // Pyszczek kózki jest na innej wysokości na każdym etapie; drugi koniec szalika trzyma gracz (prawy brzeg).
    const mouth = pole.zwierzak.point(pole.zwierzak.art().pyszczek);
    const hand = { x: 408, y: 330 };
    const sag = 26 - shownPull * 0.12;
    const mid = { x: (mouth.x + hand.x) / 2, y: (mouth.y + hand.y) / 2 + sag };
    const curve = `M${mouth.x.toFixed(1)} ${mouth.y.toFixed(1)} Q${mid.x.toFixed(1)} ${mid.y.toFixed(1)} ${hand.x} ${hand.y}`;
    scarf.innerHTML = `${line(curve, 27)}${line(curve, 20, "#e8465a")}<path d="${curve}" fill="none" stroke="#ffffff" stroke-width="20" stroke-dasharray="11 24"/>${shape("M392 306 C420 300 432 352 396 352 C376 350 376 310 392 306 Z", "#f6d0a4", 3.4)}`;
  }

  function tap() {
    if (ending || clock < 0) return;
    // Najbliższe uderzenie: przed chwilą albo za chwilę.
    const off = Math.min(clock, EVERY - clock);
    if (judged) return;
    judged = true;
    if (off <= WINDOW) {
      hits += 1;
      pull += 9;
      pole.wynik(`${hits} z ${BEATS}`);
      pole.dzwiek("gwiazdka", { pitch: 0.8 + (hits % 6) * 0.08 });
      pole.wybuch(["serce"], RING.x, RING.y, 4, 46);
      pole.zwierzak.play("zabawa");
    } else {
      pull += 2;
      pole.dzwiek("klik", { pitch: 0.7 });
    }
  }

  return {
    pointer: (type) => type === "down" && tap(),
    key(name) {
      if (name === " " || name === "Enter") tap();
      return true;
    },
    update(dt) {
      if (ending) {
        ending += dt;
        shownPull += (-150 - shownPull) * (1 - Math.exp(-dt * 6));
        pole.zwierzak.place({ x: 118 + shownPull * 0.35 });
        draw();
        if (ending > 1.5)
          pole.koniec({
            punkty: hits,
            tekst: `${hits} ${plural(hits, "równe pociągnięcie", "równe pociągnięcia", "równych pociągnięć")}. A potem kózka wygrała. Jak zawsze.`,
          });
        return;
      }
      const before = clock;
      clock += dt;
      // Połowa drogi między uderzeniami: od teraz liczy się następne.
      if (before < EVERY / 2 && clock >= EVERY / 2) judged = false;
      if (clock >= EVERY || (before < 0 && clock >= 0)) {
        if (before >= 0) clock -= EVERY;
        beat += 1;
        pole.dzwiek("tupot", { pitch: beat % 2 ? 1 : 0.85, volume: 0.5 });
        pull = Math.max(-40, pull - 7);
        if (beat > BEATS) {
          ending = 0.01;
          pole.zwierzak.play("popis", { restart: true });
          pole.glos("radosc");
          pole.dzwiek("fiu");
          pole.powiedz("Hyc! I szalik jest już po drugiej stronie.", { time: 2 });
          halo.style.display = "none";
          return;
        }
      }
      shownPull += (pull - shownPull) * (1 - Math.exp(-dt * 8));
      pole.zwierzak.place({ x: 118 + Math.max(-20, Math.min(60, shownPull * 0.6)), turn: -4 + shownPull * 0.03 });
      const left = clock < 0 ? -clock / 1.6 : 1 - clock / EVERY;
      const size = 1 + left * 1.9;
      move(halo, RING.x, RING.y, 0, size);
      halo.style.opacity = String(Math.min(1, 1.4 - left));
      draw();
    },
    test: () => ({ doUderzenia: clock < 0 ? -clock : EVERY - clock, uderzenie: beat }),
  };
}
