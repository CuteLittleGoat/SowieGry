// Sowi Pupil — „Bańki” (Humbaczek, od Maluszka): Humbaczek puszcza bańki noskiem, a gracz przebija je stuknięciem albo
// przeciągnięciem palca. W niektórych są prezenty (więcej punktów). Trwa 35 sekund, wynik: punkty.
import { blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";
import { group, move, near, plural, waves } from "./rysuj.js";

const TIME = 35;
const GIFTS = [
  {
    punkty: 3,
    svg: shape("M0 -15 L4.4 -5 L15 -4 L7 3 L9.4 14 L0 8 L-9.4 14 L-7 3 L-15 -4 L-4.4 -5 Z", "#f4c542", 2.6),
  },
  {
    punkty: 3,
    svg: `${inkOval(0, 0, 13, 13, "#ff9d4d", 2.6)}${oval(-4, -4, 2, 2, "#3b2f4a")}${oval(4, -4, 2, 2, "#3b2f4a")}${oval(-4, 4, 2, 2, "#3b2f4a")}${oval(4, 4, 2, 2, "#3b2f4a")}`,
  },
  {
    punkty: 2,
    svg: `${shape("M-12 4 C-8 -8 6 -8 10 0 L17 -7 V10 L10 4 C4 12 -8 12 -12 4 Z", "#ff9fb2", 2.6)}${oval(-5, 1, 1.8, 2, "#3b2f4a")}`,
  },
];
// Kafelki łazienki na cały ekran, także szeroki.
const TILES = [
  ...Array.from({ length: 9 }, (_, index) => `M-600 ${270 - index * 70} H1000`),
  ...Array.from({ length: 20 }, (_, index) => `M${-590 + index * 80} -300 V330`),
].join(" ");
const TINTS = ["#ffffff", "#ffe3ee", "#e4ddf6", "#dff8e6"];

export function createBubbles(pole) {
  const { losuj, etap } = pole;
  group(pole.tyl, `${line(TILES, 3, "#b4e2ef")}${blob(waves(330), "#5cc8e8")}${blob(waves(352), "#4db4d6")}`);
  pole.zwierzak.place({ x: 200, y: 432, scale: 0.72 });
  const bubbles = [];
  let time = TIME;
  let wait = 0.4;
  let score = 0;
  let popped = 0;
  let down = false;
  pole.wynik("0");

  function blow() {
    const gift = losuj() < 0.24 ? GIFTS[Math.floor(losuj() * GIFTS.length)] : null;
    const size = gift ? 30 : 17 + losuj() * 17;
    const node = group(
      pole.przod,
      `<circle r="${size.toFixed(1)}" fill="${TINTS[Math.floor(losuj() * 4)]}" fill-opacity=".55" stroke="#3b2f4a" stroke-width="2.6"/>${gift?.svg || ""}<path d="M${(-size * 0.62).toFixed(1)} ${(-size * 0.2).toFixed(1)} A${(size * 0.66).toFixed(1)} ${(size * 0.66).toFixed(1)} 0 0 1 ${(-size * 0.14).toFixed(1)} ${(-size * 0.64).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`,
    );
    bubbles.push({
      node,
      size,
      gift,
      x: 200 + (losuj() - 0.5) * 30,
      y: 300 - [0, 10, 20, 26][etap],
      side: (losuj() - 0.5) * 150,
      rise: 46 + losuj() * 34 + (34 - size) * 0.9,
      sway: losuj() * 6,
      age: 0,
    });
    move(bubbles[bubbles.length - 1].node, 200, 300, 0, 0.1);
    if (losuj() < 0.4) pole.dzwiek("babelki", { pitch: 1.3, volume: 0.35 });
  }

  function pop(bubble) {
    bubbles.splice(bubbles.indexOf(bubble), 1);
    bubble.node.remove();
    popped += 1;
    score += bubble.gift?.punkty || 1;
    pole.wynik(String(score));
    pole.dzwiek("puf", { pitch: 1.9 - bubble.size * 0.02 });
    pole.wybuch(bubble.gift ? ["gwiazdka", "serce"] : ["kropla"], bubble.x, bubble.y, bubble.gift ? 7 : 3, 40);
    if (bubble.gift) pole.dzwiek("gwiazdka");
    if (popped % 9 === 0) pole.zwierzak.play("radosc", { restart: true });
  }

  function poke(x, y) {
    pole.zwierzak.look((x - 200) / 140, (y - 320) / 160);
    for (const bubble of [...bubbles]) if (near(x, y, bubble.x, bubble.y, bubble.size + 9)) pop(bubble);
  }

  return {
    pointer(type, x, y) {
      if (type === "down") down = true;
      if (type === "up") down = false;
      if (type === "down" || (type === "move" && down)) poke(x, y);
    },
    update(dt) {
      time -= dt;
      wait -= dt;
      if (time > 2 && wait <= 0) {
        wait = 0.42 + losuj() * 0.36;
        blow();
      }
      for (const bubble of [...bubbles]) {
        bubble.age += dt;
        const grow = Math.min(1, bubble.age * 2.2);
        bubble.x += (bubble.side * Math.exp(-bubble.age * 0.7) + Math.sin(bubble.age * 2 + bubble.sway) * 16) * dt;
        bubble.x = Math.max(bubble.size, Math.min(400 - bubble.size, bubble.x));
        bubble.y -= bubble.rise * dt;
        move(bubble.node, bubble.x, bubble.y, 0, grow);
        if (bubble.y < -150) {
          bubbles.splice(bubbles.indexOf(bubble), 1);
          bubble.node.remove();
        }
      }
      if (time <= 0)
        pole.koniec({
          punkty: score,
          tekst: `${popped} ${plural(popped, "bańka", "bańki", "baniek")} i ${score} ${plural(score, "punkt", "punkty", "punktów")}. Mydło jest teraz wszędzie.`,
        });
    },
    test: () => ({ banki: bubbles.filter(({ age }) => age > 0.4).map(({ x, y }) => ({ x, y })) }),
  };
}
