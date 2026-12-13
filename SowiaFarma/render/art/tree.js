// Sowia Farma — Sowie Drzewko w doniczce (etap 3, P8; Analiza 9, rozdz. 10.6): rysunek do chatki w Sowim Domu
// (render/interior.js) i do Atlasu grafik. Drzewko rośnie razem z listkami przyjaźni (wszystkie zdobyte listki —
// `treeStage`), a każdy rozwinięty pąk to kwiatek na koronie w kolorze swojej gałęzi. Gdy jakiś pąk czeka na
// rozwinięcie (są wolne listki), nad koroną błyszczy złoty listek. Styl jak reszta grafik (render/art/kit.js).
import { BUDS } from "../../data/tree.js";
import { LINE, TAU, ell, leaf, poly, roundRect, shade, shadow, shine, star, stalk } from "./kit.js";

// Kolory kwiatków według gałęzi (te same w arkuszu drzewka — ui/tree-icons.js).
export const BRANCH_COLORS = Object.freeze({
  korzenie: "#ff9fb2",
  pien: "#ff9d4d",
  wojowniczka: "#8fd3ff",
  czarodziejka: "#c9a7f0",
  poszukiwaczka: "#7fd8c4",
  korona: "#f4c542",
  farma: "#ffffff",
});
const POT = "#e08a5a";
const BARK = "#a8724a";
const CROWN = "#7cc96a";
const CROWN_DARK = "#5cb85f";

// Etapy wzrostu: od ilu listków (wszystkich, także wydanych) — sadzonka, małe, średnie, duże i rozłożyste drzewko.
export const TREE_STAGES = Object.freeze([0, 1, 10, 25, 45]);
/** Etap wzrostu (0–4) dla liczby wszystkich listków. */
export const treeStage = (leaves) => TREE_STAGES.reduce((stage, need, index) => (leaves >= need ? index : stage), 0);

// Korona na etapach 1–4: środek (od góry obiektu) i promień, ile kulek liści dookoła.
const CROWNS = Object.freeze([
  null,
  Object.freeze({ cy: 0.98, r: 0.26, blobs: 3 }),
  Object.freeze({ cy: 0.84, r: 0.33, blobs: 4 }),
  Object.freeze({ cy: 0.72, r: 0.39, blobs: 5 }),
  Object.freeze({ cy: 0.62, r: 0.44, blobs: 6 }),
]);

/** Kwiatek pąka: 5 płatków w kolorze gałęzi i żółty środek; (x, y) — środek, `r` — promień płatka. */
export function budFlower(context, x, y, r, color) {
  for (let index = 0; index < 5; index += 1) {
    const angle = -Math.PI / 2 + (index * TAU) / 5;
    ell(context, x + Math.cos(angle) * r, y + Math.sin(angle) * r, r * 0.78, r * 0.78, color, LINE * 0.45);
  }
  ell(context, x, y, r * 0.55, r * 0.55, "#ffe27a", LINE * 0.45);
}

/**
 * Sowie Drzewko w doniczce: (x, y) — lewy górny róg obiektu 1 × 2 kafelki (doniczka w dolnym kafelku, korona nad nią).
 * `leaves` — wszystkie listki (wielkość drzewka), `buds` — rozwinięte pąki (kwiatki w kolorach gałęzi, w kolejności
 * rozwijania), `ready` — czeka pąk do rozwinięcia (złoty listek nad koroną).
 */
export function sowieDrzewko(context, x, y, { leaves = 0, buds = [], ready = false } = {}) {
  const cx = x + 0.5;
  const stage = treeStage(leaves);
  shadow(context, cx, y + 1.9, 0.36, 0.08);
  // Pień albo łodyżka sadzonki (rysowane przed doniczką — wyrasta z ziemi).
  const crown = CROWNS[stage];
  if (!crown) {
    stalk(
      context,
      [
        [cx, y + 1.4],
        [cx + 0.03, y + 1.2],
        [cx, y + 1.02],
      ],
      "#5cb85f",
      0.05,
    );
    leaf(context, cx, y + 1.08, 0.2, 0.08, -0.9, CROWN, { lw: LINE * 0.7 });
    leaf(context, cx, y + 1.04, 0.22, 0.09, 0.85, CROWN, { lw: LINE * 0.7 });
  } else {
    const top = y + crown.cy;
    const base = 0.07 + stage * 0.012;
    poly(
      context,
      [
        [cx - base, y + 1.42],
        [cx - base * 0.55, top + 0.1],
        [cx + base * 0.55, top + 0.1],
        [cx + base, y + 1.42],
      ],
      BARK,
      LINE * 0.8,
    );
    context.fillStyle = shade(BARK, 0.25);
    context.fillRect(cx - base * 0.25, top + 0.2, base * 0.3, y + 1.3 - top - 0.2);
    // Boczne gałązki od średniego drzewka.
    if (stage >= 2) {
      stalk(
        context,
        [
          [cx, top + 0.42],
          [cx - 0.14, top + 0.3],
          [cx - 0.24, top + 0.22],
        ],
        BARK,
        0.035,
        LINE * 0.7,
      );
      stalk(
        context,
        [
          [cx, top + 0.34],
          [cx + 0.12, top + 0.24],
          [cx + 0.22, top + 0.16],
        ],
        BARK,
        0.035,
        LINE * 0.7,
      );
    }
    // Korona: ciemniejsze kulki z tyłu, jaśniejsze z przodu, połysk w lewym górnym rogu.
    const blob = (index, count, scale) => {
      const angle = -Math.PI / 2 + (index * TAU) / count + 0.3;
      return [cx + Math.cos(angle) * crown.r * 0.62, top + Math.sin(angle) * crown.r * 0.5, crown.r * scale];
    };
    for (let index = 0; index < crown.blobs; index += 1) {
      const [bx, by, br] = blob(index, crown.blobs, 0.55);
      ell(context, bx, by, br, br * 0.92, CROWN_DARK, LINE * 0.8);
    }
    ell(context, cx, top, crown.r * 0.86, crown.r * 0.74, CROWN, LINE * 0.8);
    for (let index = 0; index < crown.blobs; index += 2) {
      const [bx, by, br] = blob(index, crown.blobs, 0.42);
      ell(context, bx, by + 0.02, br, br * 0.9, CROWN, 0);
    }
    shine(context, cx - crown.r * 0.42, top - crown.r * 0.42, crown.r * 0.2, crown.r * 0.11, -0.6, 0.75);
    // Kwiatki rozwiniętych pąków: spirala „złotego kąta” po koronie (te same miejsca przy każdym rysowaniu).
    const flowers = buds.filter((id) => BUDS[id]);
    const size = 0.038 + stage * 0.004;
    flowers.forEach((id, index) => {
      const angle = index * 2.39996 + 0.5;
      const spread = Math.sqrt((index + 0.6) / Math.max(8, flowers.length + 0.6));
      const fx = cx + Math.cos(angle) * crown.r * 0.72 * spread;
      const fy = top + Math.sin(angle) * crown.r * 0.56 * spread;
      budFlower(context, fx, fy, size, BRANCH_COLORS[BUDS[id].branch] || "#ff9fb2");
    });
  }
  // Doniczka: kielich z rantem, ziemia i listek na boku.
  poly(
    context,
    [
      [x + 0.22, y + 1.44],
      [x + 0.78, y + 1.44],
      [x + 0.7, y + 1.9],
      [x + 0.3, y + 1.9],
    ],
    POT,
  );
  ell(context, cx, y + 1.42, 0.27, 0.05, "#7a5236", LINE * 0.6);
  roundRect(context, x + 0.17, y + 1.36, 0.66, 0.14, 0.05, shade(POT, 0.2));
  leaf(context, cx - 0.06, y + 1.74, 0.16, 0.06, 1.1, CROWN, { lw: LINE * 0.6 });
  shine(context, x + 0.31, y + 1.56, 0.04, 0.1, 0.15, 0.6);
  // Wolne listki do wydania: złoty listek z iskierką nad koroną.
  if (ready) {
    const ty = y + (crown ? crown.cy - crown.r - 0.12 : 0.84);
    leaf(context, cx + 0.26, ty + 0.12, 0.24, 0.09, 0.5, "#f4c542", { lw: LINE * 0.8 });
    star(context, cx + 0.42, ty - 0.04, 0.07, 4, 0.4, "#fff6c2", LINE * 0.5);
  }
}
