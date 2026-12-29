// Sowi Pupil — „Hu-hu echo” (Sówka, od Brzdąca): Sówka śpiewa melodię na czterech polach, a gracz ją powtarza. Każda
// runda to jedna nutka więcej, trzecia pomyłka kończy koncert. Pola mają różne kolory, kształty i wysokości nut, więc
// działa też bez dźwięku. Wynik: najdłuższa powtórzona melodia.
import { blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";
import { group, move, plural } from "./rysuj.js";

const LONGEST = 9;
const MISTAKES = 3;
const PADS = [
  {
    x: 116,
    y: 262,
    ton: 0.75,
    kolor: "#ffb7c5",
    znak: shape(
      "M0 18 C-22 4 -21 -14 -10 -14 C-3 -14 0 -8 0 -5 C0 -8 3 -14 10 -14 C21 -14 22 4 0 18 Z",
      "#e8465a",
      3.2,
    ),
  },
  {
    x: 284,
    y: 262,
    ton: 0.94,
    kolor: "#ffe9a8",
    znak: shape("M0 -21 L6 -7 L21 -6 L10 4 L13 19 L0 11 L-13 19 L-10 4 L-21 -6 L-6 -7 Z", "#f4c542", 3.2),
  },
  {
    x: 116,
    y: 376,
    ton: 1.12,
    kolor: "#bfe9ff",
    znak: shape("M0 -21 C9 -7 15 -1 15 7 C15 16 8 20 0 20 C-8 20 -15 16 -15 7 C-15 -1 -9 -7 0 -21 Z", "#5cc8e8", 3.2),
  },
  {
    x: 284,
    y: 376,
    ton: 1.4,
    kolor: "#c9f0d4",
    znak: `${shape("M0 -20 C18 -14 18 10 0 20 C-18 10 -18 -14 0 -20 Z", "#57b36e", 3.2)}${line("M0 -10 V26", 3, "#2e8b57")}`,
  },
];
const KEYS = { ArrowUp: 0, ArrowRight: 1, ArrowLeft: 2, ArrowDown: 3 };
const PAUSE = [0.62, 0.62, 0.54, 0.48];

export function createEcho(pole) {
  const { etap, losuj } = pole;
  group(
    pole.tyl,
    `${[
      [40, 40],
      [96, 96],
      [336, 60],
      [372, 130],
      [250, 20],
      [22, 170],
    ]
      .map(([x, y], index) => oval(x, y, 2.4 + (index % 2), 2.4 + (index % 2), "#ffe9a8"))
      .join(
        "",
      )}${shape("M-600 206 C-300 214 80 182 300 200 C500 214 700 190 1000 200 V222 C700 212 500 236 300 222 C80 204 -300 236 -600 228 Z", "#8a5a3b", 3.6)}${blob("M330 190 C346 168 372 170 380 182 C368 198 346 202 330 190 Z", "#57b36e")}${blob("M60 192 C48 172 22 174 16 186 C28 200 46 202 60 192 Z", "#57b36e")}`,
  );
  const pads = PADS.map((pad) => {
    const node = group(
      pole.przod,
      `<rect x="-74" y="-50" width="148" height="100" rx="30" fill="${pad.kolor}" stroke="#3b2f4a" stroke-width="4"/>${pad.znak}`,
    );
    move(node, pad.x, pad.y);
    return { ...pad, node, glow: 0 };
  });
  const hearts = group(pole.przod);
  const tune = [];
  let phase = "nowa";
  let clock = 1.4;
  let step = 0;
  let mistakes = 0;
  let best = 0;
  pole.zwierzak.place({ x: 200, y: 200, scale: 0.62 });
  drawHearts();
  pole.wynik("0");

  // Pozostałe próby: trzy światełka między polami.
  function drawHearts() {
    hearts.innerHTML = Array.from({ length: MISTAKES }, (_, index) =>
      inkOval(200, 290 + index * 29, 7, 7, index < MISTAKES - mistakes ? "#ffe08a" : "#6a5fa8", 3),
    ).join("");
  }

  function ring(index, loud = true) {
    const pad = pads[index];
    pad.glow = 1;
    pole.dzwiek("hu-hu", { pitch: pad.ton * 1.1, variation: false, volume: loud ? 1 : 0.8 });
    pole.drobina("nutka", pad.x, pad.y - 34, { dy: -46, size: 22 });
  }

  function next() {
    tune.push(Math.floor(losuj() * 4));
    if (tune.length === 1) tune.push(Math.floor(losuj() * 4));
    replay();
  }
  function replay() {
    phase = "slucha";
    step = 0;
    clock = 0.8;
    pole.zwierzak.play("popis", { restart: true });
  }

  function press(index) {
    if (phase !== "gra") return;
    ring(index);
    pole.zwierzak.look(index % 2 ? 0.8 : -0.8, 0.9);
    if (index !== tune[step]) {
      mistakes += 1;
      drawHearts();
      pole.zwierzak.play("niesmaczne", { restart: true });
      if (mistakes >= MISTAKES) {
        end();
        return;
      }
      pole.powiedz("Hu… hm? Posłuchajmy jeszcze raz.", { time: 1.8 });
      phase = "slucha";
      step = 0;
      clock = 1.7;
      return;
    }
    step += 1;
    if (step < tune.length) return;
    best = tune.length;
    pole.wynik(String(best));
    pole.wybuch(["nutka", "gwiazdka"], 200, 120, 8, 90);
    pole.dzwiek("gwiazdka");
    pole.zwierzak.play("radosc", { restart: true });
    if (best >= LONGEST) end();
    else {
      phase = "nowa";
      clock = 1.5;
    }
  }

  function end() {
    phase = "koniec";
    clock = 1;
  }

  return {
    pointer(type, x, y) {
      if (type !== "down") return;
      const index = pads.findIndex((pad) => Math.abs(pad.x - x) < 78 && Math.abs(pad.y - y) < 54);
      if (index >= 0) press(index);
    },
    key(name) {
      if (name in KEYS) press(KEYS[name]);
      return true;
    },
    update(dt) {
      clock -= dt;
      for (const pad of pads) {
        pad.glow = Math.max(0, pad.glow - dt * 2.6);
        move(pad.node, pad.x, pad.y, 0, 1 + pad.glow * 0.08);
        pad.node.style.filter = pad.glow > 0.05 ? `brightness(${(1 + pad.glow * 0.3).toFixed(2)})` : "";
        pad.node.style.opacity = phase === "gra" || pad.glow > 0.05 ? "1" : "0.72";
      }
      if (clock > 0) return;
      if (phase === "nowa") next();
      else if (phase === "slucha") {
        if (step < tune.length) {
          ring(tune[step], false);
          pole.zwierzak.look(tune[step] % 2 ? 0.8 : -0.8, 0.9);
          step += 1;
          clock = PAUSE[etap];
        } else {
          phase = "gra";
          step = 0;
          pole.zwierzak.look(0, 0);
          if (tune.length === 2) pole.powiedz("Teraz Ty!", { time: 1.4 });
        }
      } else if (phase === "koniec")
        pole.koniec({
          punkty: best,
          tekst: best
            ? `Echo na ${best} ${plural(best, "nutkę", "nutki", "nutek")}. Sąsiedzi pytają, kiedy następny koncert.`
            : "Koncert był krótki, ale bardzo szczery.",
        });
    },
    test: () => ({
      faza: phase,
      nastepne: phase === "gra" ? tune[step] : null,
      pola: PADS.map(({ x, y }) => ({ x, y })),
    }),
  };
}
