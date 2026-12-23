// Sowia Farma — ruch postaci (prośba właściciela z 2026-12-23: „żeby NPC nie stali statycznie”): pozy liczone
// z zegara gry (render/art/pose.js), kilka stałych póz na postać (obrazki z pamięci), postać nie schodzi ze swojego
// kafelka, przy ograniczonym ruchu stoi, a rysunki wszystkich mieszkańców, gości i Henia działają w każdej pozie.
import assert from "node:assert/strict";
import test from "node:test";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import {
  ACTS,
  ACT_TIME,
  HOP_MAX,
  STEP_MAX,
  STILL,
  poseKey,
  residentAct,
  residentPose,
  whalePose,
} from "../../SowiaFarma/render/art/pose.js";
import { drawObject } from "../../SowiaFarma/render/ground.js";
import { drawResident, npcWhale } from "../../SowiaFarma/render/town.js";
import { FARM } from "../../SowiaFarma/data/maps.js";

const PEOPLE = Object.keys(FRIENDS);
// Dziesięć minut gry po 12 klatek na sekundę.
const TIMES = Array.from({ length: 7200 }, (_, at) => at / 12);

// Kontekst 2D, który liczy wypełnienia i pilnuje, żeby żadna liczba nie była błędna; `save` i `restore` w parze.
function fakeContext() {
  const calls = { fill: 0, bad: 0, depth: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  return new Proxy(
    { calls },
    {
      get(target, name) {
        if (name === "calls") return calls;
        if (name in target) return target[name];
        if (name === "measureText") return () => ({ width: 1 });
        if (/^create.*Gradient$/.test(String(name))) return (...values) => (check(...values), { addColorStop() {} });
        return (...values) => {
          check(...values);
          if (name === "fill") calls.fill += 1;
          if (name === "save") calls.depth += 1;
          if (name === "restore") calls.depth -= 1;
        };
      },
      set: (target, name, value) => ((target[name] = value), true),
    },
  );
}

test("ruch: każda postać robi wszystkie czynności, każda w swoim rytmie, a chwila daje zawsze tę samą pozę", () => {
  for (const id of PEOPLE) {
    const acts = new Set(TIMES.map((time) => residentAct(id, time).act));
    assert.deepEqual([...acts].sort(), [...new Set(ACTS)].sort(), id);
    assert.deepEqual(residentPose(id, { time: 12.3 }), residentPose(id, { time: 12.3 }));
  }
  const rhythm = (id) => TIMES.slice(0, 600).map((time) => poseKey(residentPose(id, { time })));
  assert.notDeepEqual(rhythm("pola"), rhythm("bartek"));
});

test("ruch: postać zostaje na swoim kafelku, a póz do zapamiętania jest mało (płynność)", () => {
  for (const id of PEOPLE) {
    const keys = new Set();
    for (const time of TIMES) {
      const pose = residentPose(id, { time });
      assert.ok(Math.abs(pose.step) <= STEP_MAX + 1e-9 && pose.hop >= 0 && pose.hop <= HOP_MAX + 1e-9, id);
      keys.add(poseKey(pose));
    }
    assert.ok(keys.size >= 8 && keys.size <= 14, `${id}: ${keys.size} póz`);
  }
});

test("ruch: Sówka obok — postać macha; ograniczony ruch — wszyscy stoją", () => {
  const near = Array.from({ length: 40 }, (_, at) => residentPose("flora", { time: (at * ACT_TIME) / 40, near: true }));
  assert.ok(near.filter((pose) => pose.wave > 0).length > 20);
  for (const time of [0, 3.3, 17, 400]) {
    assert.deepEqual(residentPose("flora", { time, reducedMotion: true, near: true }), STILL);
    assert.deepEqual(whalePose({ time, reducedMotion: true }), { bob: 0, spout: 1, blink: false, drift: 0 });
  }
  const spouts = TIMES.slice(0, 120).map((time) => whalePose({ time }).spout);
  assert.ok(Math.max(...spouts) > 1.1 && Math.min(...spouts) >= 0.35, "Henio puszcza fontannę");
});

test("ruch: rysunki mieszkańców, gości, kózki-pomocnicy i Henia w każdej pozie — bez błędów", () => {
  const poses = [
    STILL,
    { ...STILL, breath: 1 },
    { ...STILL, breath: -1, blink: true },
    { ...STILL, tilt: -2 },
    { ...STILL, tilt: 2, hop: HOP_MAX },
    { ...STILL, wave: 1, step: STEP_MAX },
    { ...STILL, wave: 2 },
  ];
  const helper = FARM.objects.find((object) => object.kind === "helperGoat");
  for (const pose of poses) {
    for (const id of PEOPLE.filter((who) => !["kozka", "humbak"].includes(FRIENDS[who].species))) {
      const context = fakeContext();
      drawResident(context, id, 1, 2, pose, false);
      assert.ok(context.calls.fill > 10, id);
      assert.equal(context.calls.bad, 0, `${id}: ${poseKey(pose)}`);
      assert.equal(context.calls.depth, 0, `${id}: save i restore w parze`);
    }
    const context = fakeContext();
    drawObject(context, helper, { pose });
    assert.ok(context.calls.fill > 10);
    assert.equal(context.calls.bad + context.calls.depth, 0);
  }
  for (const time of [0, 1.2, 2.5, 4.9]) {
    const context = fakeContext();
    npcWhale(context, 5, 5, whalePose({ time }));
    assert.equal(context.calls.bad + context.calls.depth, 0);
  }
});
