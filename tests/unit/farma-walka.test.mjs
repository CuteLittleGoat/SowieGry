// Sowia Farma — walka w kopalni, etap K4 (Analiza 9, rozdz. 4): ćma zauważa Sówkę, podlatuje, ŚWIECI przed atakiem
// (ostrzeżenie) i dopiero potem rani — Sówka, która odleci, unika rany; po ranie chwila bez ran; Tryb Przytulny —
// połowa obrażeń; ataki klas (miecz z bliska, bicz na 2, gwiazdka z różdżki na 4 — w locie, pancerna dostaje od gwiazdek
// połowę), przepędzona ćma odlatuje (zdarzenie `shooed`), umiejętności (Huragan, Gwiezdny deszcz, Nosek raz na poziom),
// złota ćma ucieka i znika, ćmy nie przelatują przez ściany. Etap K5: boss Ćma Księżycowa (pyłek, trzy fazy, wezwane
// ćmy, szarża z ostrzeżeniem) i obrona kózki przed pająkami (zdarzenia `goatSaved` / `goatFled`).
import assert from "node:assert/strict";
import { test } from "node:test";
import { foeDamage, foeHp } from "../../SowiaFarma/data/mine.js";
import {
  BOSS_INDEX,
  COMBAT,
  createCombat,
  fightMood,
  foeNear,
  foeOf,
  owlAttack,
  stepCombat,
  useAbility,
  abilityLeft,
} from "../../SowiaFarma/sim/combat.js";

// Każde pole wolne (`isFloor` walki).
const open = () => true;

// Poziom kopalni z przeciwnikami `foes`; `stats` — siła Sówki do walki.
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

test("klasy premium: Orbita odpycha i rani, Deszczyk usypia (śpiący nie atakuje), Abordaż — raz na poziom, przy skrzynkach", () => {
  const owl = { x: 5.5, y: 5.5, facing: 1 };
  // Orbita: obrażenia × 1,5 w promieniu 2,5, ćmy odlatują o 2 kafelki, chwila bez ran.
  const orbit = createCombat(
    level([
      { kind: "lampion", x: 6, y: 5 },
      { kind: "lampion", x: 10, y: 10 },
    ]),
    stats(),
  );
  const near = orbit.foes[0];
  const before = Math.hypot(near.x - owl.x, near.y - owl.y);
  const used = useAbility(orbit, owl, stats({ ability: "orbita", damage: 2 }));
  assert.ok(used.ok);
  assert.ok(used.events.some((event) => event.type === "orbit"));
  assert.equal(near.hp, near.max - 3);
  assert.ok(Math.hypot(near.x - owl.x, near.y - owl.y) >= before + 1.9);
  assert.equal(orbit.foes[1].hp, orbit.foes[1].max);
  assert.ok(orbit.invuln >= 1.2 && orbit.orbit > 0);
  assert.equal(useAbility(orbit, owl, stats({ ability: "orbita" })).reason, "odnowienie");
  // Ściana zatrzymuje odpychaną ćmę.
  const walled = createCombat(level([{ kind: "lampion", x: 6, y: 5 }]), stats());
  const startX = walled.foes[0].x;
  useAbility(walled, owl, stats({ ability: "orbita" }), { isFloor: (x) => x <= 6 });
  assert.ok(walled.foes[0].x < 7 && walled.foes[0].x >= startX);
  // Deszczyk: przeciwnicy w promieniu 3,5 śpią `stats.sleep` s — nie podlatują i nie atakują; potem znów walczą.
  const rain = createCombat(
    level([
      { kind: "pylek", x: 6, y: 5 },
      { kind: "pylek", x: 12, y: 12 },
    ]),
    stats(),
  );
  const asleep = useAbility(rain, owl, stats({ ability: "deszczyk", sleep: 4 }));
  assert.deepEqual(asleep.events, [{ type: "rain", count: 1 }]);
  assert.equal(rain.foes[0].sleepT, 4);
  assert.equal(rain.foes[1].sleepT, 0);
  const x = rain.foes[0].x;
  const quiet = run(rain, owl, 3.5, { isFloor: open });
  assert.equal(quiet.filter((event) => event.type === "hurt" || event.type === "warn").length, 0);
  assert.equal(rain.foes[0].x, x);
  const awake = run(rain, owl, 4, { isFloor: open });
  assert.ok(awake.some((event) => event.type === "warn"));
  // Boss śpi krócej (1,5 s), a szarża się przerywa.
  const boss = createCombat({ ...level([], 5), event: { kind: "boss", boss: { x: 5, y: 4 }, done: false } }, stats());
  boss.foes[0].charge = { stage: "warn", t: 1, dx: 1, dy: 0 };
  useAbility(boss, owl, stats({ ability: "deszczyk", sleep: 4 }));
  assert.equal(boss.foes[0].sleepT, 1.5);
  assert.equal(boss.foes[0].charge, null);
  // Abordaż: raz na poziom i tylko, gdy są skrzynki.
  const board = createCombat(level([]), stats());
  assert.equal(useAbility(board, owl, stats({ ability: "abordaz" }), { chests: 0 }).reason, "bez-skrzynek");
  assert.deepEqual(useAbility(board, owl, stats({ ability: "abordaz" }), { chests: 2 }).events, [{ type: "abordaz" }]);
  assert.equal(useAbility(board, owl, stats({ ability: "abordaz" }), { chests: 2 }).reason, "juz");
  assert.equal(abilityLeft(board, stats({ ability: "abordaz" })), Infinity);
});

test("bronie z dystansu klas premium i Kapeć: pocisk w locie z własnym wyglądem (`look`), zasięg z broni", () => {
  const owl = { x: 5.5, y: 5.5, facing: 1 };
  const combat = createCombat(level([{ kind: "lampion", x: 8, y: 5 }]), stats());
  const shot = owlAttack(combat, 0, owl, stats({ range: 3, ranged: true, shot: "kapec", damage: 2 }));
  assert.ok(shot.ok && shot.ranged);
  assert.equal(combat.stars[0].look, "kapec");
  run(combat, owl, 0.6, { isFloor: open });
  assert.equal(combat.foes[0].hp, combat.foes[0].max - 2);
  // Broń z bliska z `ranged: false` (Packa) — od razu; stare wywołania bez `ranged` — zasięg ≥ 4 to gwiazdka.
  const melee = createCombat(level([{ kind: "lampion", x: 6, y: 5 }]), stats());
  assert.equal(owlAttack(melee, 0, owl, stats({ range: 1, ranged: false })).ranged, undefined);
  const legacy = createCombat(level([{ kind: "lampion", x: 8, y: 5 }]), stats());
  owlAttack(legacy, 0, owl, stats({ range: 4 }));
  assert.equal(legacy.stars[0].look, "rozdzka");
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

// Poziom z bossem.
const bossLevel = (levelNo = 5) => ({
  key: `farma:f-walka:kopalnia:1:${levelNo}`,
  level: levelNo,
  foes: [],
  event: { kind: "boss", done: false, boss: { x: 10, y: 6 } },
});

test("boss: zdrowie z poziomu, pyłek tylko z daleka (rani po chwili, pół serduszka), z bliska w fazie 1 — bez pyłku", () => {
  const combat = createCombat(bossLevel(), stats());
  const boss = foeOf(combat, BOSS_INDEX);
  assert.equal(boss.hp, foeHp("boss", 5));
  assert.equal(createCombat(bossLevel(), stats(), { cozy: true }).foes[0].hp, foeHp("boss", 5, { cozy: true }));
  // Z daleka: obłoczki lecą do Sówki; rana zawsze pół serduszka.
  const far = run(combat, { x: 3.5, y: 7.5, facing: 1 }, 8);
  assert.ok(far.some((event) => event.type === "dust"));
  const dustHurt = far.filter((event) => event.type === "hurt");
  assert.ok(dustHurt.length > 0);
  assert.ok(dustHurt.every((event) => event.amount === 1 && event.kind === "pylek-bossa"));
  // Tuż przy bossie w fazie 1 — bez pyłku (walka wręcz nie jest karana „za darmo”).
  const near = createCombat(bossLevel(), stats());
  const owl = { x: 10.5, y: 7.5, facing: 1 };
  const events = [];
  for (let step = 0; step < 30 * 8; step += 1) {
    const foe = foeOf(near, BOSS_INDEX);
    owl.x = foe.x;
    owl.y = foe.y + 1;
    events.push(...stepCombat(near, 1 / 30, owl));
  }
  assert.ok(!events.some((event) => event.type === "dust"));
});

test("boss: faza 2 wzywa 3–5 ćm-pyłków, faza 3 — szarża świeci i dopiero potem rani; pokonany — wezwane odlatują", () => {
  const combat = createCombat(bossLevel(10), stats());
  const boss = foeOf(combat, BOSS_INDEX);
  const owl = { x: 4.5, y: 7.5, facing: 1 };
  boss.hp = boss.max * 0.6;
  const second = run(combat, owl, 0.2);
  assert.ok(second.some((event) => event.type === "bossPhase" && event.phase === 2));
  const summon = second.find((event) => event.type === "summon");
  assert.ok(summon && summon.count >= 3 && summon.count <= 5);
  const summoned = combat.foes.filter((foe) => foe.summoned && !foe.gone);
  assert.equal(summoned.length, summon.count);
  // Faza 3: szarża — najpierw ostrzeżenie (`charge`), rana bossa dopiero po `chargeWarn` s.
  for (const foe of summoned) foe.gone = true;
  boss.hp = boss.max * 0.3;
  const third = [];
  let chargeAt = -1;
  let hurtAt = -1;
  for (let step = 0; step < 30 * 20 && hurtAt < 0; step += 1) {
    for (const event of stepCombat(combat, 1 / 30, owl)) {
      third.push(event);
      if (event.type === "charge" && chargeAt < 0) chargeAt = step / 30;
      if (event.type === "hurt" && event.kind === "boss") hurtAt = step / 30;
    }
    // Sówka stoi w miejscu — szarża w nią trafi.
  }
  assert.ok(third.some((event) => event.type === "bossPhase" && event.phase === 3));
  assert.ok(chargeAt >= 0, "szarża");
  assert.ok(hurtAt >= chargeAt + COMBAT.chargeWarn - 0.05, "rana po ostrzeżeniu");
  const hurt = third.find((event) => event.type === "hurt" && event.kind === "boss");
  assert.equal(hurt.amount, foeDamage("boss", 10));
  // Pokonanie: `bossDefeated`, wezwane ćmy odlatują, pyłek znika.
  const last = createCombat(bossLevel(), stats());
  const lastBoss = foeOf(last, BOSS_INDEX);
  lastBoss.hp = lastBoss.max * 0.5;
  run(last, { x: 3.5, y: 7.5, facing: 1 }, 4);
  assert.ok(last.foes.some((foe) => foe.summoned && !foe.gone));
  lastBoss.hp = 0.5;
  const hit = owlAttack(last, BOSS_INDEX, { x: lastBoss.x, y: lastBoss.y + 1, facing: 1 }, stats());
  assert.ok(hit.events.some((event) => event.type === "bossDefeated"));
  assert.ok(last.foes.every((foe) => foe.gone));
  assert.equal(last.dust.length, 0);
});

// Poziom z wydarzeniem „kózka” (kózka i pęknięcia w ścianach).
const goatLevel = (levelNo = 4) => ({
  key: `farma:f-walka:kopalnia:1:${levelNo}`,
  level: levelNo,
  foes: [],
  event: {
    kind: "kozka",
    done: false,
    goat: { x: 8, y: 6 },
    cracks: [
      { x: 2, y: 2 },
      { x: 14, y: 10 },
    ],
  },
});

test("kózka: pająki ze szczelin idą do kózki i gryzą — bez pomocy kózka ucieka; Sówki nie ranią", () => {
  const combat = createCombat(goatLevel(), stats());
  assert.equal(combat.goat.hp, 6);
  assert.equal(createCombat(goatLevel(), stats({ goat: 2 })).goat.hp, 8);
  const events = run(combat, { x: 20, y: 20, facing: 1 }, 60);
  assert.ok(events.some((event) => event.type === "spider"));
  assert.ok(events.some((event) => event.type === "goatBite"));
  assert.ok(events.some((event) => event.type === "goatFled"));
  assert.ok(!events.some((event) => event.type === "goatSaved"));
  assert.ok(!events.some((event) => event.type === "hurt"));
  assert.ok(combat.goat.done);
  assert.ok(combat.foes.every((foe) => foe.gone));
});

test("kózka: przepędzone pająki (`goatSpider`) — po 45 s kózka uratowana, reszta pająków znika", () => {
  const combat = createCombat(goatLevel(), stats());
  const owl = { x: 8.5, y: 7.2, facing: 1 };
  const events = [];
  for (let step = 0; step < 30 * 60 && !combat.goat.done; step += 1) {
    for (const spider of combat.foes.filter((foe) => foe.goatSpider && !foe.gone)) {
      // Sówka „podlatuje” do pająka i go przegania.
      owl.x = spider.x;
      owl.y = spider.y + 0.5;
      combat.attackCd = 0;
      const attack = owlAttack(combat, spider.index, owl, stats({ damage: 9 }));
      events.push(...attack.events);
    }
    events.push(...stepCombat(combat, 1 / 30, owl));
  }
  assert.ok(events.some((event) => event.type === "shooed" && event.goatSpider));
  assert.ok(events.some((event) => event.type === "goatSaved"));
  assert.ok(!events.some((event) => event.type === "goatFled"));
  assert.ok(combat.time >= 45);
  assert.ok(combat.foes.every((foe) => foe.gone));
});

test("nastrój muzyki (K7): spokój, kiedy szkodniki śpią lub odleciały; walka, kiedy gonią albo kózka w opałach; boss", () => {
  assert.equal(fightMood(null), "spokoj", "poza poziomem (Przedsionek)");
  const combat = createCombat(level([{ kind: "pylek", x: 6, y: 5 }]), stats());
  run(combat, { x: 20, y: 20, facing: 1 }, 1);
  assert.equal(combat.foes[0].state, "idle");
  assert.equal(fightMood(combat), "spokoj", "ćma śpi na swoim miejscu");
  run(combat, { x: 4.5, y: 5.5, facing: 1 }, 0.5);
  assert.equal(fightMood(combat), "walka", "ćma zauważyła Sówkę");
  combat.foes[0].gone = true;
  assert.equal(fightMood(combat), "spokoj", "wszystkie przepędzone");
  const boss = createCombat(bossLevel(), stats());
  assert.equal(fightMood(boss), "boss", "boss od wejścia, nawet zanim zauważy Sówkę");
  for (const foe of boss.foes) foe.gone = true;
  assert.equal(fightMood(boss), "spokoj", "po wygranej — spokój");
  const goat = createCombat(goatLevel(), stats());
  assert.equal(fightMood(goat), "walka", "obrona kózki");
  goat.goat.done = true;
  for (const foe of goat.foes) foe.gone = true;
  assert.equal(fightMood(goat), "spokoj");
});
