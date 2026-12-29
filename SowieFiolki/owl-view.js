// Sowie Fiolki — Sówka na półce i przy planszy: mały rysunek na płótnie w wyglądzie gracza (gatunek, skórka, dodatek
// z Garderoby) ze wspólnego atlasu. Rysuje się tylko przy zmianie miny (mrugnięcie co kilka sekund, radość, zmartwienie),
// więc gdy nic się nie dzieje, telefon nie ma nic do roboty.
import { SPRITES } from "../shared/world/catalog.js";
import { OWL_ANCHOR, OWL_POSES, OWL_SIZE, drawOwl, owlLayers } from "../shared/world/owl.js";

const owlPose = (pose) => ({
  box: [128, 128],
  size: [OWL_SIZE, OWL_SIZE],
  anchor: OWL_ANCHOR,
  layers: owlLayers(pose),
});

/** Katalog atlasu gry: Sówka w każdej pozie, jej dodatki i miny z Sowich Trójek (zachwyt, smutek). */
export const FIOLKI_SPRITES = Object.freeze({
  ...Object.fromEntries(
    Object.entries(SPRITES).filter(([name]) => name.startsWith("sowa-") || name.startsWith("garderoba-")),
  ),
  "sowa-zachwyt": owlPose({ ...OWL_POSES.radosc, eyes: "oczy-gwiazdki" }),
  "sowa-smutek": owlPose({ body: 3, wings: -16, feet: null, eyes: "oczy-smutne", pupils: null }),
});

/**
 * Sówka na płótnie `canvas`. → `mood(mina, sekundy)` („radosc”, „zachwyt”, „smutek”, „skok”; po czasie wraca spokój),
 * `draw()`, `mood()` bez argumentów → bieżąca mina, `destroy()`.
 */
export function createOwl({ canvas, atlas, cosmetic = () => "none" }) {
  const context = canvas.getContext("2d");
  let mood = "stoi";
  let back = 0;
  let blink = 0;

  function draw() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !atlas.ready()) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawOwl(context, atlas, box.width / 2, box.height * 0.95, {
      size: Math.min(box.width, box.height) * 0.86,
      cosmetic: cosmetic(),
      state: {
        sprite: `sowa-${mood}`,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        offsetY: 0,
        body: OWL_POSES[mood]?.body || 0,
        stars: false,
        time: 0,
      },
    });
  }

  function setMood(next, seconds = 1.6) {
    if (next === undefined) return mood;
    clearTimeout(back);
    mood = next;
    draw();
    if (next !== "stoi") back = setTimeout(() => setMood("stoi"), seconds * 1000);
    return mood;
  }

  // Mruganie co 3–6 s, tylko w spokoju i gdy Sówkę widać.
  function scheduleBlink() {
    blink = setTimeout(
      () => {
        if (mood === "stoi" && document.visibilityState === "visible" && canvas.offsetParent) setMood("mruga", 0.14);
        scheduleBlink();
      },
      3000 + Math.random() * 3000,
    );
  }
  scheduleBlink();

  return {
    draw,
    mood: setMood,
    destroy() {
      clearTimeout(back);
      clearTimeout(blink);
    },
  };
}
