// Sowia Farma — grafiki kopalni, etap K2 (Analiza 9): każda ćma (w ruchu, bez ruchu, świecąca przed atakiem,
// przepędzona), pająk, boss w czterech kolorach i trzech fazach, kamienie i kryształy (z pęknięciami), rzeczy
// na poziomie, Kret Wiesław, Kuźnia, stroje trzech klas z każdą rzeczą ekwipunku, ikony łupów i ekwipunku oraz cała
// jaskinia każdej strefy z generatora rysują się bez błędów i bez wartości nieskończonych; Ciemny Las (K5b) — ściółka
// i ściany trzech stref, przeszkody, szkodniki, śluz, listki, Królowa Bielinków i drogowskaz — też.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLASS_IDS, FOREST_ZONES, GEAR, POTIONS, ROCKS, ZONES } from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS, itemInfo } from "../../SowiaFarma/data/items.js";
import * as art from "../../SowiaFarma/render/art/mine.js";
import * as forest from "../../SowiaFarma/render/art/forest.js";
import { drawOutfit, paintGearIcon, paintOutfit } from "../../SowiaFarma/render/art/outfits.js";
import { paintItemIcon } from "../../SowiaFarma/render/art/items.js";
import { generateLevel } from "../../SowiaFarma/sim/mine.js";

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, text: [], bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  return {
    calls,
    globalAlpha: 1,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillRect: noop,
    fillText: (value, ...values) => {
      check(...values);
      calls.text.push(value);
    },
    measureText: (value) => ({ width: String(value).length * 0.1 }),
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arcTo: noop,
    arc: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    ellipse: noop,
    rect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    clip: noop,
    setLineDash: noop,
    createLinearGradient: (...values) => (check(...values), gradient),
    createRadialGradient: (...values) => (check(...values), gradient),
  };
}

test("ćmy, pająk i boss: każdy rodzaj i poza rysuje się bez błędów", () => {
  const context = fakeContext();
  for (const kind of Object.keys(art.MOTH_ART)) {
    for (const options of [{}, { time: 1.7 }, { warn: true }, { scared: 0.6 }, { reducedMotion: true, flip: true }]) {
      const before = context.calls.fill;
      art.drawMoth(context, 2, 3, kind, options);
      assert.ok(context.calls.fill > before + 8, `${kind}`);
    }
  }
  art.drawSpider(context, 1, 1, { time: 2 });
  art.drawSpider(context, 1, 1, { reducedMotion: true, scared: 0.5, flip: true });
  for (let variant = 0; variant < 4; variant += 1)
    for (const phase of [1, 2, 3])
      art.drawBossMoth(context, 3, 4, { variant, phase, charge: phase === 3 ? 0.7 : 0, time: 1 });
  art.drawBossMoth(context, 3, 4, { variant: -1, scared: 0.5, reducedMotion: true });
  art.drawChargeWarning(context, 0, 0, 2, 3);
  assert.equal(context.calls.bad, 0);
});

test("kamienie, kryształy i rzeczy na poziomie rysują się w każdej strefie", () => {
  const context = fakeContext();
  for (const zone of ZONES) {
    for (const rock of Object.keys(ROCKS))
      for (const crack of [0, 0.5, 1]) art.drawRock(context, 1.5, 2.5, rock, { zone: zone.id, crack });
    art.paintFloorTile(context, 3, 4, zone.id);
    art.paintWallTile(context, 3, 4, zone.id, { floorBelow: true, floorLeft: true });
  }
  art.drawLadderDown(context, 1, 1, { glow: 1 });
  art.drawLadderUp(context, 1, 1);
  for (const options of [{}, { open: true }, { boss: true }, { boss: true, open: true }])
    art.drawChest(context, 1, 1, options);
  for (const key of ["grzyb:kurka-lampka", "grzyb:boczniak-swietlik", "grzyb:podgrzybek"])
    art.drawMushroomPickup(context, 1, 1, key);
  art.drawWeb(context, 1, 1);
  art.drawCrack(context, 1, 1);
  art.drawSpring(context, 1, 1, { time: 3 });
  art.drawSpring(context, 1, 1, { used: true });
  art.drawMural(context, 2, 1, ["ksiezyc", "gwiazda", "lisc", "krysztal"]);
  art.drawMole(context, 1, 2);
  art.drawLetter(context, 1, 1);
  art.drawForge(context, 0, 5, 4.6, 3.3, { time: 2 });
  art.drawForge(context, 0, 5, 4.6, 3.3, { open: false });
  art.forgeApron(context, 1, 1);
  assert.ok(context.calls.text.includes("Kuźnia"));
  assert.equal(context.calls.bad, 0);
});

test("cała jaskinia każdej strefy (także duża i z wydarzeniem) rysuje się z generatora", () => {
  const context = fakeContext();
  for (const [index, levelNo] of [3, 13, 23, 33, 43, 53, 63].entries()) {
    for (const event of [null, { kind: "kozka" }, { kind: "boss" }]) {
      const level = generateLevel(`farma:f-graf:kopalnia:${index}:${levelNo}`, levelNo, event);
      art.paintCave(context, level);
    }
  }
  assert.equal(context.calls.bad, 0);
});

test("stroje klas: każda klasa z każdą swoją rzeczą, obie warstwy; ikony ekwipunku i łupów", () => {
  const context = fakeContext();
  for (const cls of CLASS_IDS) {
    for (const layer of ["behind", "front"]) {
      drawOutfit(context, 2, 3, {
        cls,
        layer,
        size: 1.2,
        flipX: true,
        state: { scaleX: 1.1, scaleY: 0.9, rotation: 0.2, offsetY: 3, body: 2 },
      });
      for (const [id, gear] of Object.entries(GEAR)) {
        if (!gear.classes.includes(cls)) continue;
        paintOutfit(context, cls, layer, { [gear.slot]: id });
      }
    }
  }
  drawOutfit(context, 0, 0, {});
  for (const id of [...Object.keys(GEAR), ...Object.keys(POTIONS)]) assert.equal(paintGearIcon(context, id), true, id);
  assert.equal(paintGearIcon(context, "bron:nic"), false);
  for (const key of [...Object.keys(MINE_ITEMS), "skamienialosc:slimak-amonit", "skamienialosc:prakoza-w-bursztynie"])
    assert.equal(paintItemIcon(context, itemInfo(key)), true, key);
  assert.equal(context.calls.bad, 0);
});

test("Ciemny Las (K5b): ściółka i ściany stref, przeszkody, szkodniki, Królowa Bielinków, drogowskaz — bez błędów", () => {
  const context = fakeContext();
  for (const zone of FOREST_ZONES) {
    for (const rock of Object.keys(zone.rocks))
      for (const crack of [0, 0.5, 1]) {
        const before = context.calls.fill;
        forest.drawObstacle(context, 1.5, 2.5, rock, { zone: zone.id, crack });
        assert.ok(context.calls.fill > before + 3, rock);
      }
    forest.paintForestFloor(context, 3, 4, zone.id);
    forest.paintForestWall(context, 3, 4, zone.id, { floorBelow: true, floorLeft: true, floorRight: true });
    forest.paintForestWall(context, 3, 4, zone.id, { floorAbove: true });
    for (const [index, levelNo] of [4, 14, 24].entries()) {
      const level = generateLevel(`farma:f-graf:las:${index}:${levelNo}`, levelNo, null, { place: "las" });
      forest.paintForest(context, level);
    }
  }
  for (const kind of ["mszyca", "slimak", "gasienica"])
    for (const options of [
      {},
      { time: 1.3 },
      { warn: true },
      { scared: 0.5 },
      { shell: true },
      { sister: true, flip: true, reducedMotion: true },
    ]) {
      const before = context.calls.fill;
      forest.drawPest(context, 2, 3, kind, options);
      assert.ok(context.calls.fill > before + 1, kind);
    }
  for (let variant = 0; variant < 4; variant += 1)
    for (const phase of [1, 2, 3]) forest.drawQueen(context, 3, 4, { variant, phase, charge: 0.5, time: 2 });
  forest.drawQueen(context, 3, 4, { variant: -1, scared: 0.5, reducedMotion: true });
  forest.drawLeafShot(context, 1, 1, { time: 1 });
  forest.drawSlime(context, 1, 1, 0.5);
  forest.drawForestPickup(context, 1, 1, "grzyb:kurka");
  forest.drawSignpost(context, 2, 2, [
    { color: "#c9c3d3", open: true },
    { color: "#8ed16a", open: false },
    { open: false },
    { open: false },
  ]);
  assert.equal(forest.paintForestLoot(context, "ruda:miedz"), false);
  assert.equal(context.calls.bad, 0);
});
