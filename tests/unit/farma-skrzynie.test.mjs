// Sowia Farma — skrzynia w domu i skrzynka sprzedaży (uwagi użytkownika z 2026-12-06): „Fruuu” wyrzuca cały stos
// dowolnego przedmiotu ze skrzyni (także nasion, których nikt nie kupi), skrzynka sprzedaży przyjmuje tylko plony,
// „Sprzedaj wszystkie plony” odkłada wszystkie naraz, a do nocy można je wyjąć z powrotem do plecaka (pełny plecak —
// zostają w skrzynce); kwota na rano liczy się cenami dnia, jak nocna wypłata.
import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { discardFromChest } from "../../SowiaFarma/sim/actions.js";
import { boxCrops, boxValue, sellPrice, shipAllToBox, shipToBox, takeFromBox } from "../../SowiaFarma/sim/economy.js";
import { defaultState } from "../../SowiaFarma/state.js";

// Świeża farma ze skrzynką na poziomie 1.
const fresh = () => {
  const state = defaultState("f-skrzynie");
  state.levels.skrzynka = 1;
  return state;
};

test("Fruuu: cały stos znika ze skrzyni (nasiona, plony, łupy z kopalni), pusty stos — „brak-przedmiotu”", () => {
  const state = fresh();
  state.chest["nasiona:marchew"] = 12;
  state.chest["plon:dynia"] = 3;
  state.chest["ruda:miedz"] = 2;
  const result = discardFromChest(state, "nasiona:marchew");
  assert.deepEqual(result, { ok: true, key: "nasiona:marchew", count: 12 });
  assert.equal(state.chest["nasiona:marchew"], undefined, "miejsce w skrzyni się zwalnia");
  assert.equal(discardFromChest(state, "ruda:miedz").count, 2);
  assert.equal(state.chest["plon:dynia"], 3, "inne stosy zostają");
  assert.equal(discardFromChest(state, "nasiona:marchew").reason, "brak-przedmiotu");
  assert.equal(discardFromChest(state, "cos:nowego").reason, "brak-przedmiotu");
});

test("skrzynka sprzedaży: tylko plony, „Sprzedaj wszystkie plony”, wyjmowanie do plecaka i kwota na rano", () => {
  const state = fresh();
  state.bag = { "plon:marchew": 5, "plon:dynia:2": 2, "nasiona:rzodkiewka": 4, trufla: 1, "ruda:miedz": 3 };
  assert.deepEqual(boxCrops(state), ["plon:dynia:2", "plon:marchew"], "nasiona, trufle i ruda zostają w plecaku");
  assert.equal(boxValue(state), 0);
  assert.equal(shipToBox(state, "plon:marchew", 5).count, 5);
  const one = sellPrice(state, "plon:marchew", "skrzynka");
  assert.equal(boxValue(state), one * 5);
  // Rozmyślenie się: stos wraca do plecaka.
  assert.deepEqual(takeFromBox(state, "plon:marchew"), { ok: true, key: "plon:marchew", count: 5 });
  assert.equal(state.bag["plon:marchew"], 5);
  assert.equal(state.box["plon:marchew"], undefined);
  assert.equal(takeFromBox(state, "plon:marchew").reason, "brak-przedmiotu");
  // Wszystkie plony naraz.
  const all = shipAllToBox(state);
  assert.deepEqual(all, { ok: true, count: 2, pieces: 7, reason: undefined });
  assert.deepEqual(boxCrops(state), []);
  assert.equal(state.bag["nasiona:rzodkiewka"], 4);
  assert.equal(shipAllToBox(state).reason, "brak-przedmiotu");
  // Rano: Dziupaki dokładnie tyle, ile pokazywało okno.
  const money = state.money;
  const expected = boxValue(state);
  const next = advanceDay(state).state;
  assert.equal(next.money - money, expected);
  assert.deepEqual(next.box, {});
});

test("wyjmowanie ze skrzynki przy pełnym plecaku: stos zostaje w skrzynce („pelny”)", () => {
  const state = fresh();
  state.box["plon:marchew"] = 4;
  for (let index = 0; index < 40; index += 1) state.bag[`nasiona:test${index}`] = 1;
  assert.equal(takeFromBox(state, "plon:marchew").reason, "pelny");
  assert.equal(state.box["plon:marchew"], 4);
});
