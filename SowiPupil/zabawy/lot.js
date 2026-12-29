// Sowi Pupil — „Pierwszy lot” (Sówka, od Podlotka): przytrzymany palec unosi Sówkę, puszczony — pozwala jej opaść.
// Z prawej nadlatują kółka z chmurek. Nie ma zderzeń: ziemia i chmury są miękkie. Wynik: trafione kółka z szesnastu.
import { blob, line, oval, shape } from "../zwierzak/rysunek.js";
import { group, move, plural } from "./rysuj.js";

const RINGS = 16;
const GAP = 210;
const SPEED = [110, 110, 118, 128];
const X = 116;
const PUFFS = Array.from({ length: 16 }, (_, index) => (index / 16) * Math.PI * 2);

// Kółko z chmurek: tył za Sówką, przód przed nią — przelatuje naprawdę przez środek.
const half = (front) =>
  PUFFS.filter((angle) => Math.cos(angle) >= -0.01 === front)
    .map((angle) => {
      const [x, y] = [Math.cos(angle) * 26, Math.sin(angle) * 62];
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="#ffffff" stroke="#8fb8d8" stroke-width="5"/>`;
    })
    .join("");
const filling = (front) =>
  PUFFS.filter((angle) => Math.cos(angle) >= -0.01 === front)
    .map((angle) => oval((Math.cos(angle) * 26).toFixed(1), (Math.sin(angle) * 62).toFixed(1), 16.4, 16.4, "#ffffff"))
    .join("");

export function createFlight(pole) {
  const { etap, losuj } = pole;
  const hills = group(pole.tyl);
  const HILL = "M0 440 V372 C60 326 120 330 180 366 C240 400 300 344 360 340 C420 338 460 372 520 372 V440 Z";
  const far = [0, 1, 2, 3].map(() =>
    group(
      hills,
      `<g transform="translate(0 -30)">${blob(HILL, "#cfe8b8")}<path d="M0 440 H520 V560 H0 Z" fill="#cfe8b8"/></g>`,
    ),
  );
  const close = [0, 1, 2, 3].map(() =>
    group(
      hills,
      `${blob(HILL, "#9bd27f")}<path d="M0 438 H520 V560 H0 Z" fill="#9bd27f"/>${[
        [70, 356],
        [250, 392],
        [420, 356],
      ]
        .map(
          ([x, y]) =>
            `${line(`M${x} ${y} V${y - 18}`, 6, "#8a5a3b")}${shape(`M${x} ${y - 66} L${x + 20} ${y - 14} H${x - 20} Z`, "#57b36e", 3)}`,
        )
        .join("")}`,
    ),
  );
  const rings = Array.from({ length: RINGS }, (_, index) => ({
    x: 480 + index * GAP,
    y: 0,
    back: group(pole.tyl, half(false) + filling(false)),
    front: group(pole.przod, half(true) + filling(true)),
    done: false,
  }));
  // Wysokości płyną jak ścieżka: następne kółko jest zawsze w zasięgu.
  let height = 210;
  for (const ring of rings) {
    height = Math.max(110, Math.min(310, height + (losuj() - 0.5) * 210));
    ring.y = height;
  }
  let y = 210;
  let speed = 0;
  let hold = false;
  let travel = 0;
  let score = 0;
  let flap = 0;
  const scale = [0.42, 0.42, 0.42, 0.44][etap];
  const place = () =>
    pole.zwierzak.place({ x: X, y: y + 106 * scale, scale, turn: Math.max(-16, Math.min(18, speed * 0.07)) });
  place();
  pole.zwierzak.play("zabawa");
  pole.wynik(`0 z ${RINGS}`);

  return {
    pointer(type) {
      if (type === "down") hold = true;
      if (type === "up") hold = false;
    },
    update(dt) {
      travel += SPEED[etap] * dt;
      speed += (hold ? -430 : 330) * dt;
      speed *= Math.exp(-dt * 1.5);
      y += speed * dt;
      if (y > 352) {
        // Miękkie lądowanie na trawie i od razu w górę.
        if (speed > 60) pole.drobina("puch", X, 380, { dy: -40 });
        y = 352;
        speed = -90;
      }
      if (y < 34) {
        y = 34;
        speed = 30;
      }
      flap -= dt;
      if (hold && flap <= 0) {
        flap = 0.34;
        pole.dzwiek("machniecie", { pitch: 1.2, volume: 0.6 });
      }
      place();
      far.forEach((node, index) => move(node, (index - 1) * 516 - ((travel * 0.25) % 516), 0));
      close.forEach((node, index) => move(node, (index - 1) * 516 - ((travel * 0.6) % 516), 16));
      for (const [index, ring] of rings.entries()) {
        const x = ring.x - travel;
        const visible = x > -500 && x < 900;
        for (const node of [ring.back, ring.front]) {
          node.style.display = visible ? "" : "none";
          if (visible) move(node, x, ring.y, 0, ring.done ? 1.12 : 1);
        }
        if (ring.done || x > X) continue;
        ring.done = true;
        if (Math.abs(y - ring.y) > 50) continue;
        score += 1;
        pole.wynik(`${score} z ${RINGS}`);
        pole.dzwiek("gwiazdka", { pitch: 0.85 + (index % 8) * 0.07 });
        pole.wybuch(["gwiazdka", "puch"], X, ring.y, 6, 70);
      }
      const last = rings[RINGS - 1];
      if (last.done && last.x - travel < -90)
        pole.koniec({
          punkty: score,
          tekst: `${score} ${plural(score, "kółko", "kółka", "kółek")} z ${RINGS} i miękkie lądowanie. Prawie na łapkach.`,
        });
    },
    test: () => {
      const next = rings.find((ring) => !ring.done);
      return { y, cel: next?.y ?? y, predkosc: speed };
    },
  };
}
