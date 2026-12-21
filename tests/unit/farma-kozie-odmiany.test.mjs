// Sowia Farma — kozie odmiany roślin (Analiza 14, etap M3 — NIESPODZIANKA, tylko w dokumentacji technicznej): sześć
// roślin wyrasta w ok. 10% siewów zwykłej rośliny (los z ziarnem), do 2. etapu udaje zwykłą roślinę (nazwa, mróz,
// „Wykop”), od 3. widać kózkę; nigdy w sklepie, zamówieniach, hicie dnia ani w nasionach w prezencie; Klementyna
// i Bogna uwielbiają każdą z nich i mają dla każdej własny dymek.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRng } from "../../shared/engine/rng.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import { PLANTS, SURPRISES, plantById } from "../../SowiaFarma/data/plants.js";
import { paintFarmPlant } from "../../SowiaFarma/render/art/plants.js";
import { harvest, sow, uproot } from "../../SowiaFarma/sim/actions.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import { makeOrder, pickHit, refreshUnlocks, sellPrice, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { giftLine, giveGift, reactionOf } from "../../SowiaFarma/sim/friends.js";
import { freezes, frostRisk } from "../../SowiaFarma/sim/frost.js";
import { shownPlant, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const GOATS = PLANTS.filter((entry) => entry.unlock.surprise);
const plant = (state, area, index, fields) =>
  Object.assign(tileAt(state, area, index), { t: "grzadka", age: 0, harvests: 0, sown: 1, wet: 1, ...fields });

test("M3: 6 kozich odmian nigdy się nie odblokowuje — bez sklepu, hitu dnia i zamówień przez cały rok", () => {
  assert.deepEqual(
    GOATS.map((entry) => entry.id),
    ["koziaRzodkiewka", "koziTulipan", "koziaTruskawka", "koziSlonecznik", "koziaDynia", "koziaKapusta"],
  );
  const state = defaultState("f-kozie-sklep");
  state.stats.soldTotal = 100_000;
  state.town.hearts = 10_000;
  refreshUnlocks(state);
  for (const entry of GOATS) {
    assert.equal(state.town.unlocked.includes(entry.id), false, entry.id);
    assert.equal(state.town.unlocked.includes(entry.from), true, `${entry.from}: zwykła roślina jest w sklepie`);
  }
  const goatKeys = new Set(GOATS.flatMap((entry) => [`nasiona:${entry.id}`, `plon:${entry.id}`]));
  for (let day = 1; day <= 112; day += 3) {
    state.day = day;
    for (const shop of ["kozy", "kwiaciarnia"])
      assert.ok(!shopOffers(state, shop).some((offer) => goatKeys.has(offer.key)), `${shop}, dzień ${day}`);
    assert.ok(!GOATS.some((entry) => entry.id === pickHit(state)), `hit dnia ${day}`);
    for (let at = 0; at < 10; at += 1)
      assert.ok(!goatKeys.has(makeOrder(state, createRng(`kozie:${day}:${at}`))?.item), `zamówienie ${day}`);
  }
});

test("M3: z nasion zwykłej rośliny w ok. 10% siewów wyrasta kozia odmiana — ten sam siew, ten sam wynik", () => {
  for (const entry of GOATS) {
    const base = plantById(entry.from);
    const season = base.seasons[0];
    const day = { wiosna: 1, lato: 29, jesien: 57 }[season];
    const area = base.place;
    let goats = 0;
    const total = 300;
    for (let farm = 0; farm < total / 10; farm += 1) {
      const state = defaultState(`f-kozia-${entry.id}-${farm}`);
      state.day = day;
      state.levels.ogrod = Math.max(1, state.levels.ogrod || 0);
      state.bag[`nasiona:${base.id}`] = 10;
      for (let sown = 0; sown < 10; sown += 1) {
        plant(state, area, 0, { plant: null, age: 0 });
        const result = sow(state, area, 0, base.id);
        assert.equal(result.ok, true, `${entry.id}: ${result.reason}`);
        assert.ok([base.id, entry.id].includes(result.plant));
        if (result.plant === entry.id) goats += 1;
      }
    }
    assert.ok(goats > total * 0.05 && goats < total * 0.16, `${entry.id}: ${goats} z ${total}`);
  }
  const again = () => {
    const state = defaultState("f-kozia-powtorka");
    state.bag["nasiona:dynia"] = 1;
    state.day = 57;
    plant(state, "pole", 3, { plant: null });
    return sow(state, "pole", 3, "dynia").plant;
  };
  assert.equal(again(), again());
  // Kozich odmian nie da się posiać (nie mają nasion), a same nie mają dalszych niespodzianek.
  const state = defaultState("f-kozia-nasiona");
  state.day = 57;
  plant(state, "pole", 3, { plant: null });
  assert.equal(sow(state, "pole", 3, "koziaDynia").reason, "brak-nasion");
  for (const entry of GOATS) assert.equal(SURPRISES[entry.id], undefined);
});

test("M3: do 2. etapu kozia odmiana nazywa się jak zwykła roślina; „Wykop” oddaje jej nasiono; plon jest droższy", () => {
  for (const entry of GOATS) {
    const base = plantById(entry.from);
    const state = defaultState(`f-kozia-opis-${entry.id}`);
    state.day = { wiosna: 1, lato: 29, jesien: 57 }[base.seasons[0]];
    state.levels.ogrod = Math.max(1, state.levels.ogrod || 0);
    const area = base.place;
    plant(state, area, 0, { plant: entry.id, age: 1 });
    assert.equal(shownPlant(entry, 1).id, base.id);
    assert.ok(tileInfo(state, area, 0).startsWith(`${base.name} — `), `${entry.id}: ${tileInfo(state, area, 0)}`);
    tileAt(state, area, 0).age = entry.days;
    assert.ok(tileInfo(state, area, 0).startsWith(`${entry.name} — `), entry.id);
    const picked = harvest(state, area, 0);
    assert.equal(picked.ok, true, entry.id);
    assert.ok(
      Object.keys(state.bag).some((key) => key.startsWith(`plon:${entry.id}`)),
      `${entry.id}: plon w plecaku`,
    );
    assert.ok(state.stats.species.includes(entry.id), `${entry.id}: nowy gatunek w zielniku`);
    assert.ok(sellPrice(state, `plon:${entry.id}`) > sellPrice(state, `plon:${base.id}`) * 0.9, entry.id);
    plant(state, area, 1, { plant: entry.id, age: 1 });
    const back = uproot(state, area, 1);
    assert.equal(back.key, `nasiona:${base.id}`, entry.id);
  }
});

// Atrapa płótna, która zapisuje każde wywołanie i ustawienie (kolor, grubość) — do porównania dwóch rysunków.
function recorder() {
  const log = [];
  const gradient = { addColorStop: (...values) => log.push(["stop", ...values]) };
  return {
    log,
    context: new Proxy(
      {},
      {
        get: (target, name) => {
          if (name === "createLinearGradient" || name === "createRadialGradient")
            return (...values) => (log.push([name, ...values]), gradient);
          if (name === "measureText") return () => ({ width: 10 });
          return (...values) => log.push([name, ...values]);
        },
        set: (target, name, value) => (log.push(["=", name, value]), true),
      },
    ),
  };
}

test("M3: do 2. etapu kozia odmiana rysuje się dokładnie jak zwykła roślina (z mrugnięciem i bez), od 3. — inaczej", () => {
  const paint = (entry, stage, blink) => {
    const { log, context } = recorder();
    paintFarmPlant(context, entry, stage, 50, 100, 64, blink);
    return JSON.stringify(log);
  };
  for (const entry of GOATS) {
    const base = plantById(entry.from);
    for (const stage of [0, 1, 2])
      for (const blink of [false, true])
        assert.equal(paint(entry, stage, blink), paint(base, stage, false), `${entry.id}: etap ${stage}`);
    for (const stage of [3, 4]) assert.notEqual(paint(entry, stage, false), paint(base, stage, false), entry.id);
  }
});

test("M3: mróz traktuje kozią odmianę jak zwykłą roślinę; na liście zagrożonych do 2. etapu widać zwykłą nazwę", () => {
  const state = defaultState("f-kozia-mroz");
  state.day = 85;
  state.frost.warned = 80;
  plant(state, "pole", 0, { plant: "koziaDynia", age: 2 });
  plant(state, "pole", 1, { plant: "koziaDynia", age: 9 });
  plant(state, "pole", 2, { plant: "koziaKapusta", age: 2 });
  plant(state, "pole", 3, { plant: "koziaTruskawka", age: 5 });
  for (const entry of GOATS)
    assert.equal(
      freezes("pole", { plant: entry.id }, entry),
      freezes("pole", { plant: entry.from }, plantById(entry.from)),
      entry.id,
    );
  const risk = frostRisk(state).filter((item) => item.areaId === "pole" && item.index < 4);
  assert.deepEqual(
    risk.map((item) => [item.index, item.plant, item.shown]),
    [
      [0, "koziaDynia", "dynia"],
      [1, "koziaDynia", "koziaDynia"],
    ],
  );
});

test("M3: Klementyna i Bogna uwielbiają każdą kozią odmianę (sekretny prezent) i mają dla każdej własny dymek", () => {
  const lines = new Set();
  for (const entry of GOATS) {
    for (const id of ["klementyna", "bogna"]) {
      assert.equal(reactionOf(id, `plon:${entry.id}`), "secret", `${id}: ${entry.id}`);
      assert.equal(reactionOf(id, `plon:${entry.id}:3`), "secret", `${id}: ${entry.id} ★★★`);
      const line = giftLine(id, "secret", `plon:${entry.id}:2`);
      assert.match(line, /^Ojej, /);
      assert.notEqual(line, FRIENDS[id].secretLine, `${entry.id}: własny dymek`);
      lines.add(line);
    }
    for (const id of Object.keys(FRIENDS).filter((other) => !["klementyna", "bogna"].includes(other)))
      assert.notEqual(reactionOf(id, `plon:${entry.id}`), "secret", `${id}: ${entry.id}`);
  }
  assert.equal(lines.size, GOATS.length, "każda kozia roślina ma inny dymek");
  assert.equal(giftLine("klementyna", "secret", "plon:koziKalafior"), FRIENDS.klementyna.secretLine);
  assert.equal(giftLine("klementyna", "secret"), FRIENDS.klementyna.secretLine, "bez klucza — dymek zapasowy");
  const state = defaultState("f-kozia-prezent");
  state.day = 3;
  state.bag["plon:koziaKapusta"] = 1;
  const result = giveGift(state, "klementyna", "plon:koziaKapusta");
  assert.deepEqual([result.ok, result.reaction, result.petals], [true, "secret", 3]);
  assert.equal(result.line, FRIENDS.klementyna.secretLines["plon:koziaKapusta"]);
});

test("M3: zapis z kozią odmianą na grządce i jej plonem w plecaku wczytuje się bez strat", () => {
  const state = defaultState("f-kozia-zapis");
  state.day = 57;
  plant(state, "pole", 0, { plant: "koziaDynia", age: 4 });
  state.bag["plon:koziaRzodkiewka:2"] = 3;
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(tileAt(loaded, "pole", 0).plant, "koziaDynia");
  assert.equal(tileAt(loaded, "pole", 0).age, 4);
  assert.equal(loaded.bag["plon:koziaRzodkiewka:2"], 3);
});
