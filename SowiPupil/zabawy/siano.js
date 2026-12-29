// Sowi Pupil — „Skarby w sianie” (Kózka, od Maluszka): palec rozgarnia kopkę siana, pod którą leży pięć skarbów.
// Skarb zbiera się, gdy palec dotknie go bez siana na wierzchu. Wynik: czas (im krócej, tym lepiej), bez limitu.
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";
import { group, move, near, shuffled } from "./rysuj.js";

const W = 3;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const TREASURES = [
  {
    nazwa: "guzik",
    svg: `${e(0, 0, 17, 17, "#f4c542")}${oval(-5, -5, 2.6, 2.6, INK)}${oval(5, -5, 2.6, 2.6, INK)}${oval(-5, 5, 2.6, 2.6, INK)}${oval(5, 5, 2.6, 2.6, INK)}`,
  },
  {
    nazwa: "marchewka",
    svg: `${s("M-14 12 C-18 8 6 -14 12 -12 C18 -8 -8 16 -14 12 Z", "#ff9d4d")}${line("M12 -12 L20 -20 M12 -12 L22 -13 M12 -12 L13 -22", 3.4, "#3fae6a")}`,
  },
  {
    nazwa: "skarpetka",
    svg: `${s("M-6 -18 H8 V2 C8 8 18 6 18 13 C18 19 -2 20 -6 14 Z", "#ff9fb2")}${line("M-5 -11 H7 M-5 -4 H7", 3.4, "#ffffff")}`,
  },
  {
    nazwa: "dzwoneczek",
    svg: `${s("M0 -17 C12 -17 11 2 17 9 H-17 C-11 2 -12 -17 0 -17 Z", "#f4c542")}${e(0, 13, 5, 4.6, "#c98a4b")}`,
  },
  {
    nazwa: "kluczyk",
    svg: `${s("M4 -4 H22 V4 H18 V10 H12 V4 H4 Z", "#c9c3d3")}${e(-7, 0, 11, 11, "#c9c3d3")}${e(-7, 0, 4, 4, "#ffffff")}`,
  },
  {
    nazwa: "kokardka",
    svg: `${s("M0 0 C-8 -12 -20 -13 -20 -5 V7 C-20 14 -8 10 0 0 C8 10 20 14 20 7 V-5 C20 -13 8 -12 0 0 Z", "#9b6ddb")}${e(0, 0, 5.4, 6, "#c9a8f0")}`,
  },
  {
    nazwa: "ciasteczko",
    svg: `${e(0, 0, 17, 16, "#e0a866")}${oval(-6, -4, 3, 2.6, "#6b4630")}${oval(6, -6, 3, 2.6, "#6b4630")}${oval(2, 6, 3, 2.6, "#6b4630")}`,
  },
];
const COUNT = 5;
const STRAWS = 132;
const REACH = 27;
const CENTER = { x: 200, y: 338 };
const COLORS = ["#f4d35e", "#eec24a", "#f7dd7d", "#e6b23c"];

export function createHay(pole) {
  const { losuj } = pole;
  group(
    pole.tyl,
    `${blob("M-600 300 H1000 V700 H-600 Z", "#d9a86c")}${line("M-600 330 H1000 M-600 420 H1000", 3, "#c4925a")}`,
  );
  const items = shuffled(TREASURES, losuj)
    .slice(0, COUNT)
    .map((item, index) => {
      const angle = (index / COUNT) * Math.PI * 2 + losuj() * 0.7;
      const far = index ? 0.42 + losuj() * 0.3 : 0.1;
      const x = CENTER.x + Math.cos(angle) * 150 * far * 1.25;
      const y = CENTER.y + 8 + Math.sin(angle) * 62 * far * 1.25;
      const node = group(pole.przod, item.svg);
      move(node, x, y, losuj() * 40 - 20);
      return { ...item, node, x, y, found: 0 };
    });
  const straws = Array.from({ length: STRAWS }, (_, index) => {
    // Kopka: gęsto w środku, rzadziej z brzegu; ostatnie źdźbła leżą na wierzchu, dokładnie na skarbach.
    const onTop = index >= STRAWS - COUNT * 9 ? items[index % COUNT] : null;
    const angle = losuj() * Math.PI * 2;
    const far = Math.sqrt(losuj());
    const x = onTop ? onTop.x + (losuj() - 0.5) * 34 : CENTER.x + Math.cos(angle) * 158 * far;
    const y = onTop ? onTop.y + (losuj() - 0.5) * 26 : CENTER.y + Math.sin(angle) * 70 * far;
    const color = COLORS[index % COLORS.length];
    const node = group(
      pole.przod,
      `${line("M-30 5 Q0 -7 30 3 M-26 -5 Q2 5 28 -7 M-22 12 Q4 0 24 11", 8, color)}${line("M-28 1 Q0 -8 27 -1", 2.4, "#c98f22")}`,
    );
    const straw = { node, x, y, turn: losuj() * 180, vx: 0, vy: 0, spin: 0 };
    move(node, x, y, straw.turn);
    return straw;
  });
  const tray = group(pole.przod);
  pole.zwierzak.place({ x: 200, y: 292, scale: 0.72 });
  let time = 0;
  let finger = null;
  let rustle = 0;

  const found = () => items.filter((item) => item.found).length;
  pole.wynik(`0 z ${COUNT}`);

  function sweep(x, y) {
    const dx = finger ? x - finger.x : 0;
    const dy = finger ? y - finger.y : 0;
    finger = { x, y };
    pole.zwierzak.look((x - 200) / 120, (y - 230) / 110);
    let touched = false;
    for (const straw of straws) {
      const away = Math.hypot(straw.x - x, straw.y - y);
      if (away > REACH) continue;
      touched = true;
      const push = (1 - away / REACH) * 120 + 40;
      const nx = away > 1 ? (straw.x - x) / away : losuj() - 0.5;
      const ny = away > 1 ? (straw.y - y) / away : losuj() - 0.5;
      straw.vx = nx * push + dx * 3.4;
      straw.vy = ny * push + dy * 3.4;
      straw.spin = (losuj() - 0.5) * 300;
    }
    if (touched && rustle <= 0) {
      pole.dzwiek("szelest", { pitch: 0.9 + losuj() * 0.3 });
      rustle = 0.28;
    }
    for (const item of items) {
      if (item.found || !near(x, y, item.x, item.y, 30)) continue;
      const cover = straws.filter((straw) => near(straw.x, straw.y, item.x, item.y, 20)).length;
      if (cover <= 1) collect(item);
    }
  }

  function collect(item) {
    item.found = time || 0.01;
    tray.append(item.node);
    pole.dzwiek("gwiazdka", { pitch: 0.9 + found() * 0.12 });
    pole.wybuch(["gwiazdka"], item.x, item.y, 6, 50);
    pole.zwierzak.play("radosc", { restart: true });
    pole.wynik(`${found()} z ${COUNT}`);
    pole.powiedz(`Jest! To ${item.nazwa}.`, { time: 1.6 });
    if (found() < COUNT) return;
    const seconds = Math.max(1, Math.round(time));
    pole.koniec({
      punkty: Math.max(1, 1000 - seconds),
      tekst: `Pięć skarbów w ${seconds} s. Siano jest teraz wszędzie, więc wszystko się zgadza.`,
    });
  }

  return {
    pointer(type, x, y) {
      if (type === "down") finger = null;
      if (type === "down" || type === "move") sweep(x, y);
      if (type === "up") finger = null;
    },
    update(dt) {
      time += dt;
      rustle -= dt;
      const slow = Math.exp(-dt * 5);
      for (const straw of straws) {
        if (Math.abs(straw.vx) + Math.abs(straw.vy) < 2) continue;
        straw.x = Math.max(-20, Math.min(420, straw.x + straw.vx * dt));
        straw.y = Math.max(276, Math.min(436, straw.y + straw.vy * dt));
        straw.turn += straw.spin * dt;
        straw.vx *= slow;
        straw.vy *= slow;
        straw.spin *= slow;
        move(straw.node, straw.x, straw.y, straw.turn);
      }
      // Znalezione skarby układają się na półeczce u góry.
      items
        .filter((item) => item.found)
        .sort((a, b) => a.found - b.found)
        .forEach((item, index) => {
          const share = 1 - Math.exp(-dt * 8);
          item.x += (92 + index * 54 - item.x) * share;
          item.y += (26 - item.y) * share;
          move(item.node, item.x, item.y);
        });
    },
    test: () => ({ skarby: items.filter((item) => !item.found).map(({ x, y }) => ({ x, y })) }),
  };
}
