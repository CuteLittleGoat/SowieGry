// Sowi Pupil — „Hop po skałkach” (Kózka, od Brzdąca): następna półka jest raz po lewej, raz po prawej. Stuknięcie po
// właściwej stronie to skok, po złej — śmieszne zachwianie. Trwa 40 sekund, wynik: liczba skałek.
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";
import { ease, group, move, plural } from "./rysuj.js";

const TIME = 40;
const STEP = 92;
const SIDE = [112, 288];
const STAND = 330;
const HOP = [0.42, 0.42, 0.34, 0.3];

const rock = (index) =>
  `${shape("M-62 0 C-64 -10 64 -12 62 0 C60 22 34 40 6 42 C-28 44 -58 24 -62 0 Z", index % 3 ? "#c9c3d3" : "#bfb6cb", 3.4)}${blob("M-60 -2 C-50 -12 50 -13 60 -2 C44 6 -44 6 -60 -2 Z", "#8fcf72")}${line("M-62 0 C-64 -10 64 -12 62 0", 3.4, INK)}${line("M-20 20 L-8 26 M20 14 L30 22", 2.6, "#a59cb3")}${index % 4 === 1 ? `${line("M34 -6 V-18", 2.6, "#3fae6a")}${oval(34, -21, 5, 5, "#ff9fb2")}${oval(34, -21, 2, 2, "#f4c542")}` : ""}`;
const cloud = "M-44 10 C-56 10 -54 -8 -40 -8 C-38 -24 -10 -26 -4 -12 C8 -22 32 -14 30 0 C44 0 42 12 30 12 Z";

export function createRocks(pole) {
  const { etap, losuj } = pole;
  const sky = group(pole.tyl);
  const clouds = [0, 1, 2, 3].map((index) => {
    const node = group(sky, blob(cloud, "#ffffff"));
    return { node, x: 60 + index * 100, y: index * 130 - 40, scale: 0.7 + (index % 3) * 0.25 };
  });
  const wall = group(pole.tyl);
  const ledges = [];
  // Najwyżej dwie skałki z rzędu po tej samej stronie, żeby wzór był czytelny.
  function addLedge() {
    const { length } = ledges;
    const [a, b] = [ledges[length - 1]?.side, ledges[length - 2]?.side];
    const side = !length ? 0 : a === b ? 1 - a : losuj() < 0.62 ? 1 - a : a;
    ledges.push({ side, node: group(wall, rock(length)) });
  }
  while (ledges.length < 7) addLedge();
  const arrows = SIDE.map((x, index) =>
    group(
      pole.przod,
      `${inkOval(0, 0, 30, 30, "#ffffff", 3.4)}${line(index ? "M-7 -12 L9 0 L-7 12" : "M7 -12 L-9 0 L7 12", 6)}`,
    ),
  );
  arrows.forEach((node, index) => move(node, index ? 352 : 48, 404));

  let time = TIME;
  let level = 0;
  let camera = 0;
  let hop = null;
  let wobble = 0;
  let left = 0;
  pole.zwierzak.place({ x: SIDE[0], y: STAND, scale: 0.56 });
  pole.wynik("0");

  function draw() {
    ledges.forEach(({ node, side }, index) => {
      const y = STAND + 2 - index * STEP + camera;
      node.style.display = y > 520 || y < -520 ? "none" : "";
      if (y <= 520 && y >= -520) move(node, SIDE[side], y);
    });
    for (const item of clouds) {
      const y = ((((item.y + camera * 0.3) % 560) + 560) % 560) - 90;
      move(item.node, item.x, y, 0, item.scale);
    }
  }
  draw();

  function tap(side) {
    if (hop || wobble > 0 || time <= 0) return;
    const next = ledges[level + 1];
    arrows[side].style.opacity = "0.5";
    setTimeout(() => (arrows[side].style.opacity = ""), 140);
    if (next.side !== side) {
      wobble = 0.55;
      pole.zwierzak.play("niesmaczne", { restart: true });
      pole.dzwiek("puf", { pitch: 1.4 });
      if (left < 2) pole.powiedz("Ojej, tam jest tylko powietrze. Druga strona!", { time: 1.6 });
      left += 1;
      return;
    }
    hop = { time: 0, from: SIDE[ledges[level].side], to: SIDE[side] };
    while (ledges.length < level + 9) addLedge();
    pole.dzwiek("skok", { pitch: 1 + (level % 8) * 0.05 });
  }

  function land() {
    hop = null;
    level += 1;
    pole.wynik(String(level));
    const { x, y } = pole.zwierzak.spot();
    pole.drobina("gwiazdka", x + 26, y - 60, { size: 20 });
    // Co piąta skałka: Podlotek podskakuje z radości, a dorosła kózka kręci piruet.
    if (level % 5 === 0) {
      pole.zwierzak.play(etap >= 3 ? "sztuczka" : "radosc", { trick: 1, restart: true });
      pole.glos("radosc");
    }
  }

  return {
    pointer: (type, x) => type === "down" && tap(x < 200 ? 0 : 1),
    key(name) {
      if (name === "ArrowLeft") tap(0);
      if (name === "ArrowRight") tap(1);
      return true;
    },
    update(dt) {
      time -= dt;
      if (wobble > 0) {
        wobble -= dt;
        pole.zwierzak.place({ turn: wobble > 0 ? Math.sin(wobble * 24) * 12 * (wobble / 0.55) : 0 });
      }
      if (hop) {
        hop.time += dt / HOP[etap];
        const share = Math.min(1, hop.time);
        const x = hop.from + (hop.to - hop.from) * ease(share);
        pole.zwierzak.place({
          x,
          y: STAND + (level * STEP - camera) * -1 - ease(share) * STEP - Math.sin(share * Math.PI) * 46,
          turn: Math.sin(share * Math.PI) * (hop.to > hop.from ? 10 : hop.to < hop.from ? -10 : 0),
        });
        if (share >= 1) land();
      }
      const target = level * STEP;
      camera += (target - camera) * (1 - Math.exp(-dt * 7));
      if (!hop) pole.zwierzak.place({ y: STAND + camera - target, x: SIDE[ledges[level].side] });
      draw();
      if (time <= 0 && !hop)
        pole.koniec({
          punkty: level,
          tekst: `${level} ${plural(level, "skałka", "skałki", "skałek")} w górę. Widok ładny, trawa jeszcze ładniejsza.`,
        });
    },
    test: () => ({ nastepna: ledges[level + 1].side, poziom: level }),
  };
}
