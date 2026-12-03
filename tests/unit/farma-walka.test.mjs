// Sowia Farma — walka w kopalni, etap K4 (Analiza 9, rozdz. 4): ćma zauważa Sówkę, podlatuje, ŚWIECI przed atakiem
// (ostrzeżenie) i dopiero potem rani — Sówka, która odleci, unika rany; po ranie chwila bez ran; Tryb Przytulny —
// połowa obrażeń; ataki klas (miecz z bliska, bicz na 2, gwiazdka z różdżki na 4 — w locie, pancerna dostaje od gwiazdek
// połowę), przepędzona ćma odlatuje (zdarzenie `shooed`), umiejętności (Huragan, Gwiezdny deszcz, Nosek raz na poziom),
// złota ćma ucieka i znika, ćmy nie przelatują przez ściany.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COMBAT,
  createCombat,
  foeNear,
  foeOf,
  owlAttack,
  stepCombat,
  useAbility,
  abilityLeft,
} from "../../SowiaFarma/sim/combat.js";

const open = () => true;

function level(foes, levelNo = 1) {
  return { key: `farma:f-walka:kopalnia:1:${levelNo}`, level: levelNo, foes };
}

const stats = (overrides = {}) => ({
  damage: 1,
  range: 1,
  pierce: 1,
  stars: 6,
  cooldown: 1,
  ability: "huragan",
  firstHitFree: false,
  ...overrides,
});

/** Kroki po 1/30 s przez `seconds`; zbiera zdarzenia. */
function run(combat, owl, seconds, options) {
  const events = [];
  for (let time = 0; time < seconds; time += 1 / 30) events.push(...stepCombat(combat, 1 / 30, owl, options));
  return events;
}

test("ćma: zauważa Sówkę, podlatuje, świeci przed atakiem i dopiero wtedy rani; potem chwila bez ran", () => {
  const combat = createCombat(level([{ kind: "pylek", x: 6, y: 5 }]), stats());
  const owl = { x: 3.5, y: 5.5, facing: 1 };
  assert.equal(combat.foes[0].state, "idle");
  const events = run(combat, owl, 6);
  const warn = events.findIndex((event) => event.type === "warn");
  const hurt = events.findIndex((event) => event.type === "hurt");
  assert.ok(warn >= 0, "ostrzeżenie");
  assert.ok(hurt > warn, "rana po ostrzeżeniu");
  const hurtEvent = events[hurt];
  assert.equal(hurtEvent.amount, 1);
  assert.equal(hurtEvent.front, true);
  // Między ranami co najmniej czas bez ran i przerwa ćmy.
  const times = [];
  const timed = createCombat(level([{ kind: "pylek", x: 4, y: 5 }]), stats());
  for (let step = 0; step < 30 * 12; step += 1)
    for (const event of stepCombat(timed, 1 / 30, owl)) if (event.type === "hurt") times.push(step / 30);
  for (let index = 1; index < times.length; index += 1) assert.ok(times[index] - times[index - 1] >= COMBAT.invuln);
});

test("unik: Sówka, która odleci, kiedy ćma świeci, nie dostaje rany; daleko — ćma wraca na swoje miejsce", () => {
  const combat = createCombat(level([{ kind: "lampion", x: 4, y: 5 }]), stats());
  const owl = { x: 4.5, y: 5.5, facing: 1 };
  let warned = false;
  for (let step = 0; step < 30 * 6 && !warned; step += 1)
    warned = stepCombat(combat, 1 / 30, owl).some((event) => event.type === "warn");
  assert.ok(warned);
  owl.x += 3;
  const after = run(combat, owl, 1.2);
  assert.ok(!after.some((event) => event.type === "hurt"));
  const far = { x: 30, y: 30, facing: 1 };
  run(combat, far, 2);
  assert.equal(combat.foes[0].state, "idle");
});

test("Tryb Przytulny i Iskierka „Twarda skorupka”: mniej obrażeń, pierwsza rana na poziomie nie boli", () => {
  const strong = (cozy, firstHitFree = false) => {
    const combat = createCombat(level([{ kind: "pancerna", x: 4, y: 5 }], 12), stats({ firstHitFree }), { cozy });
    return run(combat, { x: 4.5, y: 5.5, facing: -1 }, 8).filter((event) => event.type === "hurt");
  };
  assert.equal(strong(false)[0].amount, 2);
  assert.equal(strong(true)[0].amount, 1);
  const shielded = strong(false, true);
  assert.equal(shielded[0].amount, 0);
  assert.equal(shielded[1].amount, 2);
});

test("ataki klas: miecz z bliska (2 uderzenia na ćmę-pyłek), bicz na 2 kafelki, gwiazdka na 4 — w locie", () => {
  const owl = { x: 2.5, y: 2.5, facing: 1 };
  const melee = createCombat(level([{ kind: "pylek", x: 3, y: 2 }]), stats());
  assert.ok(owlAttack(melee, 0, owl, stats()).ok);
  assert.equal(owlAttack(melee, 0, owl, stats()).reason, "odnowienie");
  melee.attackCd = 0;
  const second = owlAttack(melee, 0, owl, stats());
  assert.ok(second.events.some((event) => event.type === "shooed"));
  assert.equal(foeOf(melee, 0), null);
  const far = createCombat(level([{ kind: "pylek", x: 4, y: 2 }]), stats());
  assert.equal(owlAttack(far, 0, owl, stats()).reason, "daleko");
  assert.ok(owlAttack(far, 0, owl, stats({ range: 2 })).ok);
  const wand = createCombat(level([{ kind: "lampion", x: 6, y: 2 }]), stats());
  const shot = owlAttack(wand, 0, owl, stats({ range: 4, damage: 4 }));
  assert.ok(shot.ok && shot.ranged);
  assert.equal(wand.stars.length, 1);
  const events = run(wand, owl, 0.6);
  assert.ok(events.some((event) => event.type === "shooed" && event.index === 0));
  assert.equal(wand.stars.length, 0);
});

test("pancerna dostaje od gwiazdek połowę; bicz z kometą trafia też ćmę za pierwszą; ściana zatrzymuje gwiazdkę", () => {
  const owl = { x: 2.5, y: 2.5, facing: 1 };
  const armored = createCombat(level([{ kind: "pancerna", x: 5, y: 2 }]), stats());
  owlAttack(armored, 0, owl, stats({ range: 4, damage: 2 }));
  const hits = run(armored, owl, 0.5).filter((event) => event.type === "hit");
  assert.equal(hits[0].amount, 1);
  const pair = createCombat(
    level([
      { kind: "pylek", x: 3, y: 2 },
      { kind: "pylek", x: 4, y: 2 },
    ]),
    stats(),
  );
  const whip = owlAttack(pair, 0, owl, stats({ range: 2, damage: 2, pierce: 2 }));
  assert.deepEqual(
    whip.events.filter((event) => event.type === "shooed").map((event) => event.index),
    [0, 1],
  );
  const walled = createCombat(level([{ kind: "pylek", x: 6, y: 2 }]), stats());
  owlAttack(walled, 0, owl, stats({ range: 4, damage: 9 }));
  const blocked = run(walled, owl, 0.6, { isFloor: (x) => x < 4 });
  assert.ok(!blocked.some((event) => event.type === "shooed"));
});

test("umiejętności: Huragan rani wszystkie ćmy obok, Gwiezdny deszcz — ćmy na ekranie, Nosek — raz na poziom", () => {
  const owl = { x: 5.5, y: 5.5, facing: 1 };
  const crowd = createCombat(
    level([
      { kind: "pylek", x: 5, y: 4 },
      { kind: "pylek", x: 6, y: 5 },
      { kind: "pylek", x: 9, y: 9 },
    ]),
    stats(),
  );
  const hurricane = useAbility(crowd, owl, stats());
  assert.equal(hurricane.events.filter((event) => event.type === "shooed").length, 2);
  assert.equal(useAbility(crowd, owl, stats()).reason, "odnowienie");
  assert.equal(abilityLeft(crowd, stats()), 12);
  const sky = createCombat(
    level([
      { kind: "lampion", x: 8, y: 5 },
      { kind: "lampion", x: 2, y: 5 },
    ]),
    stats(),
  );
  const rain = useAbility(sky, owl, stats({ ability: "gwiezdny-deszcz", cooldown: 0.8, damage: 2 }));
  assert.equal(rain.events.filter((event) => event.type === "shooed").length, 2);
  assert.equal(sky.abilityCd, 12);
  const nose = createCombat(level([]), stats());
  assert.ok(useAbility(nose, owl, stats({ ability: "nosek" })).ok);
  assert.equal(useAbility(nose, owl, stats({ ability: "nosek" })).reason, "juz");
  assert.equal(abilityLeft(nose, stats({ ability: "nosek" })), Infinity);
});

test("złota ćma ucieka i znika po 20 s; ćmy nie wlatują w ściany; stuknięcie obok ćmy ją wskazuje", () => {
  const owl = { x: 3.5, y: 3.5, facing: 1 };
  const gold = createCombat(level([{ kind: "zlota-cma", x: 5, y: 3 }]), stats());
  const events = run(gold, owl, 21);
  assert.ok(events.some((event) => event.type === "escaped"));
  assert.equal(foeOf(gold, 0), null);
  const walls = createCombat(level([{ kind: "pylek", x: 6, y: 3 }]), stats());
  run(walls, owl, 5, { isFloor: (x) => x >= 5 });
  assert.ok(walls.foes[0].x >= 5);
  const tapped = createCombat(level([{ kind: "pylek", x: 6, y: 3 }]), stats());
  assert.equal(foeNear(tapped, 6.6, 3.3), 0);
  assert.equal(foeNear(tapped, 9, 9), -1);
});
