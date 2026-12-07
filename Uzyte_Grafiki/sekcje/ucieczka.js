// Atlas grafik — dział 3: Sowia Ucieczka (SowiaUcieczka/). Postacie i przeszkody są w dziale „Sówka i postacie”;
// tu sceny biegu — każdy podgląd rysuje prawdziwy renderer gry (render.js) ze stanu biegu w danej krainie.
import { BIOMES } from "../../SowiaUcieczka/backgrounds.js";
import { createRunCamera } from "../../SowiaUcieczka/camera.js";
import { BIOME_LENGTH, VIEW } from "../../SowiaUcieczka/config.js";
import { createRun } from "../../SowiaUcieczka/game.js";
import { createRenderer } from "../../SowiaUcieczka/render.js";
import { createParticles } from "../../shared/engine/particles.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { copy, item, offscreenView, worldAtlas } from "../kit.js";

const GAME = ["Sowia Ucieczka"];
const SIZE = [360, 230];

const DECO = {
  flowers: "kwiatki w trawie",
  lamps: "latarnie",
  trzepak: "trzepaki",
  dashes: "pasy na jezdni",
  umbrellas: "parasole plażowe",
  fireflies: "świetliki",
};

/** Scena biegu: `distance` m od startu, chmura Pracu za Sówką. */
async function runScene(context, w, h, distance, { cloud = 2 } = {}) {
  const atlas = await worldAtlas();
  const { canvas, view } = await offscreenView(w, h, VIEW.minWorld);
  const camera = createRunCamera();
  const renderer = createRenderer({ canvas, view, camera, atlas });
  const run = createRun({ seed: 2026 });
  run.prime();
  if (distance) run.warp(distance);
  for (let step = 0; step < 90; step += 1) run.update(1 / 60);
  run.state.cloud = cloud;
  camera.track(run.state.owl, run.state.speed, view.layout(), 0, { snap: true });
  renderer.draw({
    state: run.state,
    animator: createOwlAnimator({ random: () => 0.5 }),
    particles: createParticles({ max: 10 }),
    dt: 0,
  });
  copy(context, canvas, w, h);
}

export const SECTION = {
  id: "ucieczka",
  title: "Sowia Ucieczka",
  range: [3000, 3999],
  note: "Sówka ucieka przed Chmurą Pracu przez kolejne krainy. Sówka, kózki, chochliki Pracu i Amic — dział „Sówka i postacie”.",
  groups: [
    {
      title: "Krainy (tła biegu)",
      note: "Kraina zmienia się co 1000 m; po Nocy nad morzem bieg wraca na Łąkę.",
      items: BIOMES.map((biome, index) =>
        item(
          `ucieczka:kraina:${biome.id}`,
          `Kraina: ${biome.name}`,
          `Tło krainy „${biome.name}”: niebo, warstwy w oddali i ${DECO[biome.deco] || "ozdoby"}, ziemia i przeszkody; z lewej Chmura Pracu.`,
          `W czasie biegu od ${index * BIOME_LENGTH} m (co ${BIOMES.length * BIOME_LENGTH} m od nowa).`,
          GAME,
          (context, w, h) => runScene(context, w, h, index * BIOME_LENGTH + 300),
          { size: SIZE },
        ),
      ),
    },
    {
      title: "Chmura Pracu",
      items: [3, 2, 1].map((cloud) =>
        item(
          `ucieczka:chmura-${4 - cloud}`,
          `Chmura Pracu — ${["", "tuż za Sówką", "bliżej", "daleko"][cloud]}`,
          "Ciemna chmura z chochlikami Pracu, która goni Sówkę (im więcej zderzeń, tym bliżej).",
          [
            "",
            "Po dwóch zderzeniach — ostatnia szansa, chmura dotyka Sówki.",
            "Po jednym zderzeniu — chmura wychodzi zza krawędzi ekranu.",
            "Na początku biegu i po odzyskaniu sił (chmura prawie schowana z lewej).",
          ][cloud],
          GAME,
          // 600 m, nie 300 m: inaczej karta „daleko” byłaby tym samym obrazkiem co kraina Łąka.
          (context, w, h) => runScene(context, w, h, 600, { cloud }),
          { size: SIZE },
        ),
      ),
    },
  ],
};
