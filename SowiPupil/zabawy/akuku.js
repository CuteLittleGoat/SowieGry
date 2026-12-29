// Sowi Pupil — „A kuku!” (Sówka, od Maluszka): sześć wielkich liści, zza jednego na chwilę mrugają oczy. Od trzeciej
// rundy liście zamieniają się miejscami. Zły liść pokazuje kogoś innego i można zgadywać dalej. Wynik: trafienia za
// pierwszym razem (z sześciu).
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";
import { ease, group, move } from "./rysuj.js";

const ROUNDS = 6;
const SPOTS = [92, 200, 308].flatMap((x) => [218, 362].map((y) => ({ x, y })));
const PEEK = [2.2, 1.9, 1.6, 1.4];
const GREENS = ["#57b36e", "#6cc27f", "#4aa564"];
const leaf = (index) =>
  `${shape("M0 -62 C26 -60 54 -34 52 0 C50 34 24 52 0 56 C-24 52 -50 34 -52 0 C-54 -34 -26 -60 0 -62 Z", GREENS[index % 3], 3.6)}${line("M0 -50 V52 M0 -26 L30 -40 M0 -26 L-30 -40 M0 4 L40 -10 M0 4 L-40 -10 M0 32 L30 22 M0 32 L-30 22", 3, "#2e8b57")}`;
const EYES = `<g data-oczy>${blob("M-34 -14 C-30 -30 30 -30 34 -14 C32 6 -32 6 -34 -14 Z", "#1f3b34")}${inkOval(-14, -13, 10.5, 10.5, "#ffffff", 3)}${inkOval(14, -13, 10.5, 10.5, "#ffffff", 3)}${oval(-13, -12, 5, 5.6, INK)}${oval(15, -12, 5, 5.6, INK)}${oval(-11, -14.6, 1.8, 1.8, "#ffffff")}${oval(17, -14.6, 1.8, 1.8, "#ffffff")}</g>`;
// Kto siedzi za złym liściem.
const OTHERS = [
  {
    text: "To tylko żabka. Udaje listek.",
    svg: `${shape("M-26 14 C-30 -10 -16 -18 0 -18 C16 -18 30 -10 26 14 C22 26 -22 26 -26 14 Z", "#8fdc6a", 3.4)}${inkOval(-13, -19, 8, 8, "#ffffff", 3)}${inkOval(13, -19, 8, 8, "#ffffff", 3)}${oval(-13, -18, 3.4, 4, INK)}${oval(13, -18, 3.4, 4, INK)}${line("M-13 6 Q0 16 13 6", 3)}`,
  },
  {
    text: "Świerszcz! Prosi o ciszę, bo ćwiczy.",
    svg: `${shape("M-24 10 C-22 -8 14 -14 26 2 C22 16 -16 20 -24 10 Z", "#a5dc5c", 3.4)}${inkOval(20, -4, 9, 9, "#a5dc5c", 3)}${oval(23, -6, 2.6, 3, INK)}${line("M22 -12 Q26 -26 38 -26 M18 -12 Q18 -26 28 -32 M-10 12 L-18 -8 L-30 20", 3)}`,
  },
  {
    text: "Ślimak. Też szuka Sówki, ale wolniej.",
    svg: `${shape("M-30 18 C-30 10 10 12 14 0 C16 -8 28 -8 28 2 C28 14 20 20 10 20 Z", "#f6d0a4", 3.4)}${inkOval(-8, 0, 17, 17, "#ff9fb2", 3.4)}${line("M-8 0 C-8 -6 0 -4 -1 2 C-2 9 -15 8 -16 -1", 3)}${line("M20 -6 L18 -18 M27 -5 L31 -16", 3)}`,
  },
];

export function createPeekaboo(pole) {
  const { etap, losuj } = pole;
  group(
    pole.tyl,
    `${blob("M-600 420 C60 392 330 394 1000 420 V700 H-600 Z", "#24503f")}${line("M-20 300 C40 250 60 190 40 -40 M420 320 C370 260 350 160 372 -40", 12, "#1f4538")}${[
      [60, 40],
      [140, 80],
      [262, 34],
      [340, 92],
      [200, 120],
    ]
      .map(([x, y]) => oval(x, y, 3, 3, "#ffe9a8", 'opacity=".8"'))
      .join("")}`,
  );
  const guests = group(pole.tyl);
  const leaves = SPOTS.map((spot, index) => {
    const node = group(pole.przod, leaf(index));
    move(node, spot.x, spot.y);
    return { node, spot: index, x: spot.x, y: spot.y, open: 0, shake: 0 };
  });
  let round = 0;
  let hiding = 0;
  let phase = "start";
  let clock = 0;
  let first = true;
  let score = 0;
  let swap = null;
  let swaps = 0;
  let eyes = null;
  pole.wynik(`0 z ${ROUNDS}`);

  const owner = () => leaves[hiding];

  function hide() {
    round += 1;
    first = true;
    hiding = Math.floor(losuj() * leaves.length);
    swaps = round < 3 ? 0 : round < 5 ? 1 : etap >= 2 ? 3 : 2;
    for (const item of leaves) item.open = 0;
    guests.replaceChildren();
    pole.zwierzak.show(false);
    phase = "czekaj";
    clock = 0.7;
    pole.dzwiek("szelest");
  }

  function showEyes() {
    phase = "mruga";
    clock = PEEK[etap] - round * 0.12;
    eyes = group(owner().node, EYES);
    pole.glos("zwykly");
  }

  function startSwap() {
    swaps -= 1;
    // Zawsze zamienia się liść z Sówką — inaczej zamiana nic by nie zmieniała.
    const other = (hiding + 1 + Math.floor(losuj() * (leaves.length - 1))) % leaves.length;
    swap = { a: owner(), b: leaves[other], time: 0 };
    phase = "zamiana";
    pole.dzwiek("fiu", { pitch: 1.2, volume: 0.6 });
  }

  function choose(x, y) {
    if (phase !== "zgaduj") return;
    const item = leaves.find((one) => !one.open && Math.abs(one.x - x) < 54 && Math.abs(one.y - y) < 64);
    if (!item) return;
    item.open = 0.01;
    if (item === owner()) {
      if (first) score += 1;
      phase = "jest";
      clock = 1.9;
      pole.zwierzak.show(true);
      pole.zwierzak.place({ x: item.x, y: item.y + 46, scale: [0.52, 0.48, 0.46, 0.44][etap] });
      pole.zwierzak.play("radosc", { restart: true });
      pole.glos("radosc");
      pole.dzwiek("gwiazdka", { pitch: 1 + round * 0.05 });
      pole.wybuch(["gwiazdka", "puch"], item.x, item.y - 20, 8, 70);
      pole.powiedz(first ? "A kuku!" : "A kuku! Dobrze schowane, co?", { time: 1.5 });
      pole.wynik(`${score} z ${ROUNDS}`);
      return;
    }
    first = false;
    const guest = OTHERS[Math.floor(losuj() * OTHERS.length)];
    const node = group(guests, guest.svg);
    move(node, item.x, item.y + 6, 0, 1.15);
    pole.dzwiek("puf", { pitch: 1.2 });
    pole.powiedz(guest.text, { time: 1.8 });
  }

  return {
    pointer: (type, x, y) => type === "down" && choose(x, y),
    update(dt) {
      clock -= dt;
      if (phase === "start") hide();
      else if (phase === "czekaj" && clock <= 0) showEyes();
      else if (phase === "mruga") {
        const blink = Math.abs(((clock * 1.6) % 1) - 0.5) < 0.07;
        eyes.style.display = blink ? "none" : "";
        if (clock <= 0) {
          eyes.remove();
          if (swaps) startSwap();
          else phase = "zgaduj";
        }
      } else if (phase === "zamiana") {
        swap.time += dt / (pole.spokojnie ? 1.2 : 0.85);
        const share = ease(Math.min(1, swap.time));
        const { a, b } = swap;
        const [from, to] = [SPOTS[a.spot], SPOTS[b.spot]];
        // Mijają się łukiem, żeby było widać, który dokąd idzie.
        const arc = Math.sin(share * Math.PI) * 26;
        a.x = from.x + (to.x - from.x) * share + arc;
        a.y = from.y + (to.y - from.y) * share - arc;
        b.x = to.x + (from.x - to.x) * share - arc;
        b.y = to.y + (from.y - to.y) * share + arc;
        if (share >= 1) {
          [a.spot, b.spot] = [b.spot, a.spot];
          for (const item of [a, b]) Object.assign(item, SPOTS[item.spot]);
          swap = null;
          if (swaps) startSwap();
          else phase = "zgaduj";
        }
      } else if (phase === "jest" && clock <= 0) {
        if (round < ROUNDS) hide();
        else {
          phase = "koniec";
          pole.koniec({
            punkty: score,
            tekst:
              score === ROUNDS
                ? "Sześć na sześć! Przed Tobą nic się nie schowa."
                : `Za pierwszym razem: ${score} z ${ROUNDS}. Reszta też się w końcu znalazła.`,
          });
        }
      }
      for (const item of leaves) {
        const want = item.open ? 1 : 0;
        if (item.open) item.open = Math.min(1, item.open + dt * 4);
        const wiggle = phase === "zgaduj" && item === owner() ? Math.sin(clock * 3) * 1.6 : 0;
        const turn = want * ease(item.open || 0) * (item.x < 200 ? -74 : 74) + wiggle;
        move(item.node, item.x + (want ? (item.x < 200 ? -40 : 40) * item.open : 0), item.y, turn, 1);
        item.node.style.opacity = item.open ? String(1 - item.open * 0.72) : "1";
      }
    },
    test: () => ({ faza: phase, lisc: { x: owner().x, y: owner().y }, runda: round }),
  };
}
