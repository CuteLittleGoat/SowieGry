// Łącz i Hoduj (nowa Sowia Szklarnia, Analiza 3, E8 — kroki 8.0–8.1): plansza 7 × 9, łączenie w łańcuchach,
// hybrydy, Sowia doniczka, kompostownik, zamówienia sąsiadek, odnawianie pomieszczeń z ułatwieniami, przeszkody
// Pracu i Amic, kózki-wzmacniacze, Basen Humbaka, pakiet startowy z dawnej Szklarni, samouczek, zapis stanu i to, że
// plansza nigdy nie blokuje się bez wyjścia.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canMerge,
  cellIndex,
  hybridOf,
  isTop,
  mergeablePairs,
  cellPosition,
  createBoard,
  emptyCells,
  exits,
  itemName,
  maxLevel,
  moveItem,
  spawnItem,
  spawnNear,
  canCross,
} from "../../LaczIHoduj/board.js";
import {
  BOARD,
  CHAINS,
  COMPOST_LEAVES,
  HYBRIDS,
  MERGE_LEAVES,
  GOAT_RULES,
  GOATS,
  NEIGHBORS,
  OBSTACLES,
  ORDERS,
  PERKS,
  POOL,
  POT,
  ROOMS,
  SAVE_VERSION,
  CROSS_LEVEL,
  KRAM,
} from "../../LaczIHoduj/config.js";
import {
  RENOVATION_STEPS,
  activeChains,
  baseChains,
  createGame,
  defaultState,
  hasPerk,
  potMax,
  potRegen,
  renovation,
  loadState,
  makeOrder,
  orderCells,
  orderLevels,
  orderReward,
  pickChain,
  poolReward,
  starterPack,
  potChains,
  potWeights,
  validOrder,
} from "../../LaczIHoduj/game.js";
import { createPool, mergePoints } from "../../LaczIHoduj/pool.js";
import { TUTORIAL_STEPS, createTutorial } from "../../LaczIHoduj/tutorial.js";

// Monstera na poziomie `level`; `queue` — losowanie z podanych liczb.
const seed = (level) => ({ chain: "monstera", level });
const queue =
  (...values) =>
  () =>
    values.length ? values.shift() : 0;

test("dane: plansza 7 × 9, łańcuch Monstery w 7 poziomach (krzyżowanie na 5.), doniczka, nagrody rosną z poziomem", () => {
  assert.deepEqual(BOARD, { cols: 7, rows: 9 });
  assert.deepEqual(CHAINS.monstera.levels, [
    "Nasionko",
    "Kiełek",
    "Sadzonka",
    "Monstera",
    "Złota Monstera",
    "Diamentowa Monstera",
    "Tęczowa Monstera",
  ]);
  assert.equal(maxLevel("monstera"), 7);
  assert.equal(CROSS_LEVEL, 5);
  assert.equal(MERGE_LEAVES.length, 8);
  assert.equal(COMPOST_LEAVES.length, 8);
  assert.equal(itemName(seed(3)), "Sadzonka");
  assert.equal(SAVE_VERSION, 2);
  assert.ok(POT.max >= 10 && POT.regen > 0);
  for (const list of [MERGE_LEAVES, COMPOST_LEAVES]) {
    for (let level = 2; level < list.length; level += 1) assert.ok(list[level] > list[level - 1]);
  }
});

test("ruchy: przeniesienie na wolne pole, połączenie takich samych (także złote), zamiana różnych; tęczowy się nie łączy", () => {
  const board = createBoard(BOARD);
  assert.equal(board.cells.length, 63);
  assert.equal(cellIndex(board, 2, 3), 23);
  assert.deepEqual(cellPosition(board, 23), { col: 2, row: 3 });
  board.cells[0] = seed(1);
  board.cells[1] = seed(1);
  board.cells[2] = seed(2);
  assert.deepEqual(moveItem(board, 0, 10), { type: "move", item: seed(1) });
  assert.equal(board.cells[0], null);
  assert.deepEqual(moveItem(board, 10, 1), { type: "merge", item: seed(2) });
  assert.equal(board.cells[10], null);
  assert.deepEqual(board.cells[1], seed(2));
  assert.deepEqual(moveItem(board, 1, 2), { type: "merge", item: seed(3) });
  board.cells[5] = seed(1);
  assert.equal(moveItem(board, 5, 2).type, "swap");
  assert.deepEqual(board.cells[2], seed(1));
  assert.deepEqual(board.cells[5], seed(3));
  assert.equal(moveItem(board, 5, 5).type, "none");
  assert.equal(moveItem(board, 20, 21).type, "none", "z pustego pola");
  // Od P5.1 dwie takie same złote rośliny łączą się w diamentową, dwie diamentowe — w tęczową (szczyt).
  board.cells[30] = seed(5);
  board.cells[31] = seed(5);
  assert.equal(canMerge(seed(5), seed(5)), true);
  assert.deepEqual(moveItem(board, 30, 31), { type: "merge", item: seed(6) });
  board.cells[30] = seed(6);
  assert.deepEqual(moveItem(board, 30, 31), { type: "merge", item: seed(7) });
  board.cells[30] = seed(7);
  assert.equal(canMerge(seed(7), seed(7)), false);
  assert.equal(moveItem(board, 30, 31).type, "swap");
});

test("Sowia doniczka: nasionko na losowym wolnym polu, ładunki wracają co 3 s, pełna plansza — nic", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  const free = emptyCells(game.board);
  const index = game.tapPot();
  assert.equal(index, free[0]);
  assert.deepEqual(game.board.cells[index], seed(1));
  assert.equal(game.state.pot.charges, POT.max - 1);
  assert.deepEqual(game.state.cells[index], seed(1), "stan zsynchronizowany");
  game.update(POT.regen - 0.1);
  assert.equal(game.state.pot.charges, POT.max - 1);
  game.update(0.2);
  assert.equal(game.state.pot.charges, POT.max);
  game.state.pot.charges = 0;
  assert.equal(game.tapPot(), -1);
  assert.equal(game.takeEvents().at(-1).type, "potEmpty");
  game.state.pot.charges = 3;
  for (const cell of emptyCells(game.board)) game.board.cells[cell] = seed(5);
  assert.equal(game.tapPot(), -1);
  assert.equal(game.takeEvents().at(-1).type, "boardFull");
  assert.equal(game.state.pot.charges, 3, "bez miejsca ładunek zostaje");
  assert.equal(spawnItem(game.board, seed(1)), -1);
});

test("łączenie daje liście i statystyki; złota — krzyżowanie, tęczowa — szczyt łańcucha; kompost zwalnia pole za liście", () => {
  const state = defaultState(0);
  const game = createGame({ state });
  game.board.cells.fill(null);
  game.board.cells[0] = seed(4);
  game.board.cells[1] = seed(4);
  game.move(0, 1);
  const merge = game.takeEvents().find((event) => event.type === "merge");
  assert.deepEqual(merge, {
    type: "merge",
    from: 0,
    to: 1,
    item: seed(5),
    leaves: MERGE_LEAVES[5],
    top: false,
    golden: true,
  });
  assert.equal(state.leaves, MERGE_LEAVES[5]);
  assert.equal(state.stats.merges, 1);
  assert.equal(state.stats.best, 5);
  assert.deepEqual(game.compost(1), seed(5));
  assert.equal(state.leaves, MERGE_LEAVES[5] + COMPOST_LEAVES[5]);
  assert.equal(game.board.cells[1], null);
  assert.equal(game.compost(1), null, "puste pole");
  assert.equal(state.stats.composted, 1);
  // Diamentowa i tęczowa (szczyt łańcucha): wyższe nagrody, rekord poziomu.
  game.board.cells[0] = seed(6);
  game.board.cells[1] = seed(6);
  game.takeEvents();
  game.move(0, 1);
  const rainbow = game.takeEvents().find((event) => event.type === "merge");
  assert.equal(rainbow.top, true);
  assert.equal(rainbow.golden, false);
  assert.equal(rainbow.leaves, MERGE_LEAVES[7]);
  assert.equal(state.stats.best, 7);
  game.compost(1);
  assert.equal(state.leaves, MERGE_LEAVES[5] + COMPOST_LEAVES[5] + MERGE_LEAVES[7] + COMPOST_LEAVES[7]);
});

test("plansza nigdy nie blokuje się bez wyjścia: pełna i bez par wciąż ma kompost, po nim doniczka znowu działa", () => {
  const game = createGame({ state: defaultState(0), random: queue(0.5) });
  const levels = [1, 2, 3, 4, 5, 6];
  // Pełna plansza bez żadnej pary do połączenia: po jednym przedmiocie z poziomów 1–6 i reszta Tęczowych Monster.
  game.board.cells = game.board.cells.map((_, index) => seed(index < 6 ? levels[index] : 7));
  assert.deepEqual(exits(game.board), { merges: 0, empty: 0, compost: 63, notes: 0 });
  assert.equal(game.tapPot(), -1);
  // Wyjście: kompost zwalnia pole, a doniczka znowu kładzie nasionko — teraz jest para (dwa nasionka).
  game.compost(10);
  const spawned = game.tapPot();
  assert.equal(spawned, 10);
  assert.equal(exits(game.board).merges, 1);
  // Pełna plansza pod samymi karteczkami Pracu: bez kompostu, ale karteczki odkleja się stuknięciami.
  const covered = createBoard(BOARD);
  covered.cells = covered.cells.map(() => seed(5));
  covered.blocks = covered.blocks.map(() => ({ type: "note", hits: 0 }));
  assert.deepEqual(exits(covered), { merges: 0, empty: 0, compost: 0, notes: 63 });
  // Losowe plansze (także z karteczkami, telefonami i skrzyniami): zawsze jest jakieś wyjście.
  let value = 1;
  const random = () => (value = (value * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 200; round += 1) {
    const board = createBoard(BOARD);
    board.cells = board.cells.map(() => (random() < 0.85 ? seed(1 + Math.floor(random() * 7)) : null));
    board.blocks = board.cells.map((item) => {
      const roll = random();
      if (roll < 0.2) return { type: "note", hits: 0 };
      if (!item && roll < 0.4) return { type: roll < 0.3 ? "phone" : "crate", hits: 0 };
      return null;
    });
    const way = exits(board);
    assert.ok(way.merges > 0 || way.empty > 0 || way.compost > 0 || way.notes > 0, `runda ${round}`);
  }
});

test("stan: nowa gra z przedmiotami startowymi, zapis i wczytanie, niepoprawne pola i inna wersja — od nowa", () => {
  const state = defaultState(1000);
  assert.equal(state.version, 2);
  assert.equal(state.cells.length, 63);
  assert.ok(state.cells.filter(Boolean).length >= 4);
  assert.ok(exits(createBoard({ ...BOARD, cells: state.cells })).merges >= 2, "od razu jest co łączyć");
  const copy = JSON.parse(JSON.stringify({ ...state, leaves: 42 }));
  copy.cells[0] = { chain: "palma", level: 2 };
  copy.cells[1] = { chain: "monstera", level: 9 };
  copy.pot.charges = 99;
  const loaded = loadState(copy, 2000);
  assert.equal(loaded.leaves, 42);
  assert.equal(loaded.cells[0], null);
  assert.equal(loaded.cells[1], null);
  // Bezpiecznik (P5.0): nieznane przedmioty nie znikają — czekają w schowku z numerem pola.
  assert.deepEqual(loaded.stash, [
    { index: 0, item: { chain: "palma", level: 2 } },
    { index: 1, item: { chain: "monstera", level: 9 } },
  ]);
  assert.equal(loaded.pot.charges, POT.max);
  assert.equal(loadState({ version: 1, leaves: 5 }, 0).leaves, 0, "stan dawnej Szklarni (v1) — nowa gra");
  assert.equal(loadState(null, 0).cells.length, 63);
});

test("bezpiecznik zapisu (P5.0): nieznane przedmioty czekają w schowku i wracają, gdy gra je zna; zapis ich nie gubi", () => {
  const state = defaultState(1000);
  const raw = JSON.parse(JSON.stringify(state));
  raw.cells = raw.cells.map(() => null);
  raw.cells[5] = { chain: "dab", level: 3 };
  raw.cells[6] = { goat: "nowaKozka" };
  raw.cells[7] = { chain: "monstera", level: 2 };
  // Znane już przedmioty ze schowka: na swoje pole (wolne), na pierwsze wolne (swoje zajęte); nieznany — dalej czeka.
  raw.stash = [
    { index: 10, item: { chain: "pilea", level: 3 } },
    { index: 7, item: { goat: "skoczek" } },
    { index: 20, item: { chain: "storczykX", level: 1, extra: { a: 1 } } },
    null,
    { index: 3 },
  ];
  const loaded = loadState(raw, 2000);
  assert.deepEqual(loaded.cells[5], null);
  assert.deepEqual(loaded.cells[7], { chain: "monstera", level: 2 });
  assert.deepEqual(loaded.cells[10], { chain: "pilea", level: 3 });
  assert.deepEqual(loaded.cells[0], { goat: "skoczek" }, "pole 7 zajęte — pierwsze wolne");
  assert.deepEqual(loaded.stash, [
    { index: 5, item: { chain: "dab", level: 3 } },
    { index: 6, item: { goat: "nowaKozka" } },
    { index: 20, item: { chain: "storczykX", level: 1, extra: { a: 1 } } },
  ]);
  // Gra działa na znanych przedmiotach, a zapis i ponowne wczytanie zachowują schowek.
  const game = createGame({ state: loaded, random: queue(0) });
  game.tapPot();
  const again = loadState(JSON.parse(JSON.stringify(game.state)), 3000);
  assert.deepEqual(again.stash, loaded.stash);
  // Pełna plansza: znany przedmiot ze schowka czeka, aż zwolni się pole.
  const full = JSON.parse(JSON.stringify(state));
  full.cells = full.cells.map(() => ({ chain: "kaktus", level: 1 }));
  full.stash = [{ index: 2, item: { chain: "paproc", level: 4 } }];
  const crowded = loadState(full, 0);
  assert.deepEqual(crowded.stash, [{ index: 2, item: { chain: "paproc", level: 4 } }]);
  crowded.cells[30] = null;
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(crowded)), 0).cells[30], { chain: "paproc", level: 4 });
});

test("dziewięć łańcuchów po 7 poziomów (z Baobabem) i siedem hybryd; doniczka odblokowuje łańcuchy z połączeniami", () => {
  const plants = ["monstera", "pilea", "paproc", "kaktus", "storczyk", "slonecznik", "truskawka", "lotos", "baobab"];
  for (const chain of plants) {
    assert.equal(maxLevel(chain), 7, chain);
    assert.equal(CHAINS[chain].hybrid, undefined);
    assert.match(CHAINS[chain].levels[5], /^Diamentow/, chain);
    assert.match(CHAINS[chain].levels[6], /^Tęczow/, chain);
  }
  assert.deepEqual(
    POT.chains.map((entry) => entry.chain),
    plants,
  );
  assert.equal(itemName({ chain: "kaktus", level: 5 }), "Kwitnący Kaktus");
  assert.equal(itemName({ chain: "baobab", level: 4 }), "Baobab");
  assert.equal(itemName({ chain: "baobab", level: 7 }), "Tęczowy Baobab");
  assert.deepEqual(Object.keys(HYBRIDS), [
    "monpilea",
    "alopaproc",
    "zlotolistka",
    "storslonek",
    "truslotos",
    "baobonstera",
    "teczokwiat",
  ]);
  for (const id of Object.keys(HYBRIDS)) {
    assert.equal(CHAINS[id].hybrid, true);
    assert.equal(maxLevel(id), 1);
    for (const parent of HYBRIDS[id].parents) assert.ok(CHAINS[parent], `${id}: ${parent}`);
  }
  assert.deepEqual(
    potChains(0).map((entry) => entry.chain),
    ["monstera"],
  );
  assert.deepEqual(
    potChains(30).map((entry) => entry.chain),
    ["monstera", "pilea", "paproc"],
  );
  assert.equal(potChains(60).length, 4);
  assert.equal(potChains(399).length, 8);
  assert.equal(potChains(400).length, 9);
  // Losowanie z wagami (monstera 4, pilea 3, paproć 2, kaktus 2 — razem 11; przed Storczykiem, od 100 połączeń).
  assert.equal(
    pickChain(0, () => 0.99),
    "monstera",
  );
  assert.equal(
    pickChain(99, () => 0),
    "monstera",
  );
  assert.equal(
    pickChain(99, () => 5 / 11),
    "pilea",
  );
  assert.equal(
    pickChain(99, () => 8 / 11),
    "paproc",
  );
  assert.equal(
    pickChain(99, () => 0.999),
    "kaktus",
  );
  // Okno doniczki (P5.2; pełna waga, od K17 starsze rzadziej): Monstera i 5 ostatnio odblokowanych.
  assert.deepEqual(
    activeChains(400).map((entry) => entry.chain),
    ["monstera", "storczyk", "slonecznik", "truskawka", "lotos", "baobab"],
  );
  assert.deepEqual(
    activeChains(220).map((entry) => entry.chain),
    ["monstera", "paproc", "kaktus", "storczyk", "slonecznik", "truskawka"],
  );
  assert.equal(
    pickChain(400, () => 0.999),
    "baobab",
  );
  // Wybór gracza (Ogród na dachu): odblokowany łańcuch bez losowania, nieodblokowany — zwykłe losowanie.
  assert.equal(
    pickChain(400, () => 0, { chosen: "pilea" }),
    "pilea",
  );
  assert.equal(
    pickChain(10, () => 0, { chosen: "baobab" }),
    "monstera",
  );
});

test("losowanie nasion (K17): starsze rośliny zostają w doniczce, a zamawiane wypadają częściej", () => {
  // Wagi po kolei z tabeli `POT.chains` — jako obiekt { łańcuch: waga }.
  const weights = (merges, orders) =>
    Object.fromEntries(potWeights(merges, orders).map((entry) => [entry.chain, entry.weight]));
  // Do 219 połączeń bez zmian (każda roślina z pełną wagą).
  assert.deepEqual(weights(219), { monstera: 4, pilea: 3, paproc: 2, kaktus: 2, storczyk: 2, slonecznik: 2 });
  // Paproć przy 300 połączeniach i Pilea, Paproć, Kaktus przy 400 — dalej w losowaniu, tylko rzadziej.
  assert.equal(weights(299).paproc, 2);
  assert.equal(weights(300).paproc, POT.oldWeight);
  assert.deepEqual(weights(400), {
    monstera: 4,
    pilea: 1,
    paproc: 1,
    kaktus: 1,
    storczyk: 2,
    slonecznik: 2,
    truskawka: 2,
    lotos: 2,
    baobab: 2,
  });
  // Każda odblokowana roślina wypada z doniczki przy każdej liczbie połączeń.
  for (const { unlock } of POT.chains) {
    const drawn = new Set();
    for (let roll = 0; roll < 1; roll += 0.01) drawn.add(pickChain(unlock, () => roll));
    assert.deepEqual(
      [...drawn],
      potChains(unlock).map((entry) => entry.chain),
      `od ${unlock} połączeń`,
    );
  }
  // Zamówienie: roślina dostaje dodatek do wagi (raz, także przy dwóch zamówieniach), hybryda — oba składniki.
  const fern = { neighbor: "puszczyk", chain: "paproc", level: 4, count: 1 };
  const hybrid = { neighbor: "pojdzka", chain: "alopaproc", level: 1, count: 1 };
  assert.equal(weights(400, [fern]).paproc, POT.oldWeight + POT.wantedWeight);
  assert.equal(weights(400, [fern]).pilea, POT.oldWeight);
  assert.deepEqual(weights(400, [fern, null, hybrid]), {
    ...weights(400),
    paproc: POT.oldWeight + POT.wantedWeight,
    kaktus: POT.oldWeight + POT.wantedWeight,
  });
  assert.deepEqual(baseChains("zlotolistka"), ["monstera", "pilea", "paproc", "kaktus"]);
  // Roślina jeszcze nieodblokowana nie wchodzi do doniczki przez zamówienie.
  assert.deepEqual(weights(0, [fern]), { monstera: 4 });

  // W grze: zamówienie na paproć sprzed 300 połączeń (zapis gracza) da się wykonać — doniczka daje paprocie.
  const saved = defaultState(0);
  saved.stats.merges = 320;
  saved.renovation = 999;
  saved.orders[0] = { ...fern, level: 1 };
  const state = loadState(JSON.parse(JSON.stringify(saved)), 0);
  assert.deepEqual(state.orders[0], { ...fern, level: 1 }, "zamówienie z zapisu zostaje");
  let step = 0;
  const game = createGame({ state, random: () => (step++ % 97) / 97 });
  let taps = 0;
  while (!game.orderCells(0) && taps < 200) {
    game.board.cells.fill(null);
    state.pot.charges = 1;
    game.tapPot();
    taps += 1;
  }
  assert.ok(game.orderCells(0), "paproć wypadła z doniczki");
  assert.ok(game.deliver(0));
  assert.equal(state.stats.orders, 1);

  // Basen Humbaka (45 sekund) — jak dotąd tylko rośliny z okna.
  const inPool = new Set();
  for (let roll = 0; roll < 1; roll += 0.01) {
    const pool = createPool({ merges: 400, random: () => roll });
    pool.spawn();
    for (const item of pool.board.cells) if (item) inPool.add(item.chain);
  }
  assert.deepEqual(
    [...inPool].sort(),
    activeChains(400)
      .map((entry) => entry.chain)
      .sort(),
  );
});

test("hybrydy: dwie różne złote rośliny z przepisu (kolejność dowolna); hybryda się nie łączy z taką samą", () => {
  // Do krzyżowania: złota roślina (poziom 5) albo hybryda (od P5.1; wcześniej — najwyższy poziom).
  const top = (chain) => ({ chain, level: CHAINS[chain].hybrid ? 1 : CROSS_LEVEL });
  assert.equal(hybridOf(top("monstera"), top("pilea")), "monpilea");
  assert.equal(hybridOf(top("pilea"), top("monstera")), "monpilea");
  assert.equal(hybridOf(top("kaktus"), top("paproc")), "alopaproc");
  assert.equal(hybridOf(top("monpilea"), top("alopaproc")), "zlotolistka");
  assert.equal(hybridOf(top("monstera"), top("kaktus")), null, "bez przepisu");
  assert.equal(hybridOf({ chain: "monstera", level: 4 }, top("pilea")), null, "nie złota");
  assert.equal(hybridOf({ chain: "monstera", level: 6 }, top("pilea")), null, "diamentowa się nie krzyżuje");
  assert.equal(hybridOf({ chain: "monstera", level: 7 }, top("pilea")), null, "tęczowa się nie krzyżuje");
  // Nowe hybrydy (P5.2).
  assert.equal(hybridOf(top("slonecznik"), top("storczyk")), "storslonek");
  assert.equal(hybridOf(top("truskawka"), top("lotos")), "truslotos");
  assert.equal(hybridOf(top("monstera"), top("baobab")), "baobonstera");
  assert.equal(hybridOf(top("truslotos"), top("storslonek")), "teczokwiat");
  assert.ok(canCross(top("pilea")) && canCross(top("teczokwiat")));
  assert.equal(canCross({ chain: "pilea", level: 6 }), false);
  assert.equal(hybridOf(top("monstera"), top("monstera")), null);
  assert.ok(isTop(top("zlotolistka")));
  const board = createBoard(BOARD);
  board.cells[0] = top("monstera");
  board.cells[1] = top("pilea");
  board.cells[2] = top("monpilea");
  board.cells[3] = top("monpilea");
  assert.equal(mergeablePairs(board), 1, "jedna para do hybrydy, dwie Monpilee się nie łączą");
  board.cells[4] = top("monstera");
  assert.equal(mergeablePairs(board), 2, "dwie złote Monstery — para do diamentowej");
  board.cells[4] = null;
  assert.deepEqual(moveItem(board, 0, 1), { type: "hybrid", item: { chain: "monpilea", level: 1 } });
  assert.equal(board.cells[0], null);
  assert.equal(moveItem(board, 2, 3).type, "swap");

  // W grze: liście za hybrydę, statystyka, kompost hybrydy, odblokowanie łańcucha po progu połączeń.
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  game.board.cells[0] = top("paproc");
  game.board.cells[1] = top("kaktus");
  game.state.stats.merges = 9;
  game.move(0, 1);
  const events = game.takeEvents();
  assert.deepEqual(
    events.find((event) => event.type === "hybrid"),
    {
      type: "hybrid",
      from: 0,
      to: 1,
      item: { chain: "alopaproc", level: 1 },
      leaves: HYBRIDS.alopaproc.leaves,
    },
  );
  assert.deepEqual(
    events.find((event) => event.type === "unlock"),
    { type: "unlock", chain: "pilea", name: "Pilea" },
  );
  assert.equal(game.state.leaves, HYBRIDS.alopaproc.leaves);
  assert.equal(game.state.stats.hybrids, 1);
  assert.equal(game.state.stats.merges, 10);
  game.compost(1);
  assert.equal(game.state.leaves, HYBRIDS.alopaproc.leaves + HYBRIDS.alopaproc.compost);
  // Zapis i wczytanie zachowują hybrydy i inne łańcuchy.
  game.board.cells[5] = top("zlotolistka");
  game.board.cells[6] = { chain: "kaktus", level: 3 };
  const loaded = loadState(JSON.parse(JSON.stringify({ ...game.state, cells: game.board.cells })), 0);
  assert.deepEqual(loaded.cells[5], top("zlotolistka"));
  assert.deepEqual(loaded.cells[6], { chain: "kaktus", level: 3 });
});

test("zamówienia: trzy sąsiadki, poziomy rosną z wykonanymi zamówieniami, pary, hybrydy i nagrody", () => {
  const state = defaultState(0);
  assert.equal(state.orders.length, NEIGHBORS.length);
  state.orders.forEach((order, slot) => {
    assert.ok(validOrder(order, NEIGHBORS[slot].id), JSON.stringify(order));
    assert.equal(order.chain, "monstera", "na starcie w doniczce jest tylko Monstera");
    assert.equal(order.level, 2, "pierwsze zamówienia — Kiełek");
  });
  assert.deepEqual(orderLevels(0), { min: 2, max: 2 });
  assert.deepEqual(orderLevels(3), { min: 2, max: 3 });
  assert.deepEqual(orderLevels(9), { min: 3, max: 5 });
  assert.deepEqual(orderLevels(ORDERS.diamondFrom - 1), { min: 3, max: 5 });
  // Od P5.1: diamentowe od 60 zamówień, tęczowe od 120.
  assert.deepEqual(orderLevels(ORDERS.diamondFrom), { min: 4, max: 6 });
  assert.deepEqual(orderLevels(ORDERS.rainbowFrom), { min: 5, max: 7 });
  assert.deepEqual(orderLevels(1000), { min: 5, max: 7 });
  // Losowanie: łańcuch (wagi doniczki), poziom w zakresie, para tylko do poziomu 3.
  assert.deepEqual(makeOrder("puszczyk", { done: 0, merges: 0 }, queue(0, 0, 0)), {
    neighbor: "puszczyk",
    chain: "monstera",
    level: 2,
    count: 2,
  });
  assert.deepEqual(makeOrder("pojdzka", { done: 9, merges: 99 }, queue(0.5, 5 / 11, 0.99)), {
    neighbor: "pojdzka",
    chain: "pilea",
    level: 5,
    count: 1,
  });
  // Hybryda od 8 zamówień, gdy jej składniki są w doniczce (Monpilea po odblokowaniu Pilei).
  assert.equal(makeOrder("puszczyk", { done: 7, merges: 99 }, queue(0, 0, 0, 0)).chain, "monstera");
  // Hybryda, której oba składniki są odblokowane: z nowych roślin (Storsłonek) i — od K17 — ze starszych (Alopaproć).
  assert.equal(makeOrder("puszczyk", { done: 8, merges: 400 }, queue(0, 0.5)).chain, "storslonek");
  assert.equal(makeOrder("puszczyk", { done: 8, merges: 400 }, queue(0, 0.3)).chain, "alopaproc");
  assert.deepEqual(makeOrder("puszczyk", { done: 8, merges: 10 }, queue(0, 0)), {
    neighbor: "puszczyk",
    chain: "monpilea",
    level: 1,
    count: 1,
  });
  // Bez powtórek zamówień innych sąsiadek (kolejna próba losowania).
  const taken = [{ neighbor: "plomykowka", chain: "monstera", level: 2, count: 1 }];
  const fresh = makeOrder("puszczyk", { done: 3, merges: 0 }, queue(0, 0, 0.9, 0, 0.99, 0.9), taken);
  assert.deepEqual(fresh, { neighbor: "puszczyk", chain: "monstera", level: 3, count: 1 });
  // Nagrody.
  assert.deepEqual(orderReward({ chain: "monstera", level: 2, count: 1 }), { leaves: ORDERS.leaves[2], stars: 1 });
  assert.deepEqual(orderReward({ chain: "pilea", level: 3, count: 2 }), { leaves: ORDERS.leaves[3] * 2, stars: 2 });
  assert.deepEqual(orderReward({ chain: "kaktus", level: 5, count: 1 }), { leaves: ORDERS.leaves[5], stars: 3 });
  assert.deepEqual(orderReward({ chain: "baobab", level: 7, count: 1 }), { leaves: ORDERS.leaves[7], stars: 6 });
  assert.deepEqual(orderReward({ chain: "monpilea", level: 1, count: 1 }), {
    leaves: ORDERS.hybridLeaves,
    stars: ORDERS.hybridStars,
  });
  // Niepoprawne zamówienia.
  assert.equal(validOrder({ neighbor: "puszczyk", chain: "palma", level: 2, count: 1 }, "puszczyk"), false);
  assert.equal(validOrder({ neighbor: "puszczyk", chain: "monstera", level: 7, count: 1 }, "puszczyk"), true);
  assert.equal(validOrder({ neighbor: "puszczyk", chain: "monstera", level: 8, count: 1 }, "puszczyk"), false);
  assert.equal(validOrder({ neighbor: "puszczyk", chain: "monstera", level: 2, count: 3 }, "puszczyk"), false);
  assert.equal(validOrder({ neighbor: "pojdzka", chain: "monstera", level: 2, count: 1 }, "puszczyk"), false);
});

test("zamówienia w grze: oddanie roślin z planszy (najpierw przeciągnięta), liście i gwiazdki, nowe zamówienie, zapis", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  game.state.orders[0] = { neighbor: "puszczyk", chain: "pilea", level: 3, count: 2 };
  game.board.cells[4] = { chain: "pilea", level: 3 };
  assert.equal(game.orderCells(0), null, "jedna sztuka z dwóch");
  assert.equal(game.deliver(0), null);
  assert.deepEqual(game.takeEvents(), [{ type: "orderMissing", slot: 0, order: game.state.orders[0] }]);
  game.board.cells[9] = { chain: "pilea", level: 3 };
  game.board.cells[20] = { chain: "pilea", level: 3 };
  assert.deepEqual(orderCells(game.board.cells, game.state.orders[0], 20), [20, 4], "najpierw pole przeciągnięte");
  assert.deepEqual(game.orderCells(0), [4, 9]);
  const order = game.state.orders[0];
  assert.deepEqual(game.deliver(0, 20), { leaves: ORDERS.leaves[3] * 2, stars: 2 });
  assert.equal(game.board.cells[20], null);
  assert.equal(game.board.cells[4], null);
  assert.deepEqual(game.board.cells[9], { chain: "pilea", level: 3 });
  assert.equal(game.state.leaves, ORDERS.leaves[3] * 2);
  assert.equal(game.state.stars, 2);
  assert.equal(game.state.stats.orders, 1);
  assert.equal(game.state.cells[20], null, "stan planszy zsynchronizowany");
  const events = game.takeEvents();
  assert.deepEqual(events[0], {
    type: "order",
    slot: 0,
    order,
    cells: [20, 4],
    leaves: ORDERS.leaves[3] * 2,
    stars: 2,
  });
  assert.equal(events[1].type, "newOrder");
  assert.ok(validOrder(game.state.orders[0], "puszczyk"), "sąsiadka od razu prosi o coś nowego");
  assert.deepEqual(events[1].order, game.state.orders[0]);
  // Hybryda w zamówieniu.
  game.state.orders[1] = { neighbor: "plomykowka", chain: "monpilea", level: 1, count: 1 };
  game.board.cells[30] = { chain: "monpilea", level: 1 };
  assert.deepEqual(game.deliver(1), { leaves: ORDERS.hybridLeaves, stars: ORDERS.hybridStars });
  // Zapis i wczytanie: zamówienia i gwiazdki zostają; niepoprawne zamówienie i stan sprzed zamówień — nowe.
  const saved = JSON.parse(JSON.stringify(game.state));
  const loaded = loadState(saved, 0);
  assert.deepEqual(loaded.orders, saved.orders);
  assert.equal(loaded.stars, saved.stars);
  saved.orders[2] = { neighbor: "pojdzka", chain: "palma", level: 2, count: 1 };
  saved.stars = -5;
  const repaired = loadState(saved, 0, queue(0));
  assert.ok(validOrder(repaired.orders[2], "pojdzka"));
  assert.deepEqual(repaired.orders[0], saved.orders[0]);
  assert.equal(repaired.stars, 0);
  const old = JSON.parse(JSON.stringify(saved));
  delete old.orders;
  delete old.stars;
  delete old.stats.orders;
  const upgraded = loadState(old, 0);
  assert.equal(upgraded.orders.length, 3);
  assert.equal(upgraded.stars, 0);
  assert.equal(upgraded.stats.orders, 0);
});

// Liczba etapów odnowy do końca pomieszczenia `id` włącznie.
const stepsThrough = (id) => {
  let total = 0;
  for (const entry of ROOMS) {
    total += entry.steps.length;
    if (entry.id === id) return total;
  }
  return total;
};

test("pomieszczenia: 10 z dawnej Szklarni i 6 nowych (P5.3) odnawianych po kolei etapami za gwiazdki", () => {
  assert.equal(ROOMS.length, 16);
  assert.deepEqual(
    ROOMS.map((entry) => entry.name),
    [
      "Doniczarnia",
      "Sala Upraw",
      "Zraszalnia",
      "Sadzonkarnia",
      "Kompostownia",
      "Krzyżówkarium",
      "Kozi Zakątek",
      "Laboratorium Pyłku",
      "Kącik Drzemki",
      "Sowie Centrum",
      "Palmiarnia",
      "Pasieka",
      "Herbaciarnia",
      "Obserwatorium",
      "Motylarnia",
      "Ogród na dachu",
    ],
  );
  assert.equal(new Set(ROOMS.map((entry) => entry.id)).size, 16);
  assert.equal(RENOVATION_STEPS, 45 + 28);
  // Dawne 10 pomieszczeń — bez zmian (te same etapy, zapis odnowy graczy znaczy to samo).
  assert.equal(
    ROOMS.slice(0, 10).reduce((sum, entry) => sum + entry.steps.length, 0),
    45,
  );
  for (let index = 1; index < ROOMS.length; index += 1) {
    assert.ok(ROOMS[index].cost >= ROOMS[index - 1].cost, "koszt etapu nie maleje");
  }
  assert.deepEqual(renovation(0), { index: 0, room: ROOMS[0], step: 0, finished: [] });
  assert.deepEqual(renovation(4), { index: 1, room: ROOMS[1], step: 1, finished: ["potting"] });
  assert.equal(renovation(RENOVATION_STEPS).room, null);
  assert.equal(renovation(RENOVATION_STEPS).finished.length, 16);
  // Gracz, który odnowił 10 dawnych pomieszczeń (45 etapów), ma teraz w toku Palmiarnię.
  assert.deepEqual(renovation(45), {
    index: 10,
    room: ROOMS[10],
    step: 0,
    finished: ROOMS.slice(0, 10).map((r) => r.id),
  });

  const game = createGame({ state: defaultState(0), random: queue(0) });
  assert.equal(game.state.renovation, 0);
  assert.equal(game.renovate(), null, "bez gwiazdek");
  assert.deepEqual(game.takeEvents(), [{ type: "renovateMissing", room: "potting", need: 1 }]);
  game.state.stars = 4;
  assert.deepEqual(game.renovate(), { room: "potting", step: 0, name: "Zamieść podłogę", roomDone: false });
  game.renovate();
  assert.deepEqual(game.renovate(), { room: "potting", step: 2, name: "Ustaw stół do sadzenia", roomDone: true });
  assert.equal(game.state.stars, 1);
  assert.equal(game.state.renovation, 3);
  assert.ok(hasPerk(game.state, "potting"));
  assert.equal(game.potMax(), POT.max + PERKS.potBonus);
  // Sala Upraw kosztuje 2 gwiazdki za etap.
  assert.equal(game.renovate(), null);
  assert.equal(game.takeEvents().at(-1).need, 1);
  // Doniczka po Doniczarni ładuje się do 14.
  game.state.pot.charges = POT.max;
  game.update(POT.regen * 3);
  assert.equal(game.state.pot.charges, POT.max + PERKS.potBonus);
});

test("ułatwienia pomieszczeń: doniczka, kiełki, kózki, kompost, hybrydy, zamówienia, Kącik Drzemki; zapis odnowy", () => {
  const at = (id) => ({ ...defaultState(0), renovation: stepsThrough(id) });
  assert.equal(potRegen(defaultState(0)), POT.regen);
  assert.equal(potRegen(at("grow")), PERKS.regenGrow);
  assert.equal(potRegen(at("seedling")), PERKS.regenSeedling);
  assert.equal(potMax(at("water")), POT.max + PERKS.potBonus);

  // Zraszalnia: kiełek z doniczki, gdy losowanie < 0,15 (kolejność: łańcuch, kiełek, pole).
  let game = createGame({ state: at("water"), random: queue(0, 0.1, 0) });
  game.board.cells.fill(null);
  assert.deepEqual(game.board.cells[game.tapPot()], { chain: "monstera", level: 2 });
  game = createGame({ state: at("water"), random: queue(0, 0.5, 0) });
  game.board.cells.fill(null);
  assert.deepEqual(game.board.cells[game.tapPot()], { chain: "monstera", level: 1 });

  // Kozi Zakątek: nasionko obok takiego samego (sąsiednie wolne pole), bez takiego — gdziekolwiek.
  const board = createBoard(BOARD);
  board.cells[cellIndex(board, 3, 4)] = seed(1);
  board.cells[cellIndex(board, 3, 3)] = seed(2);
  const placed = spawnNear(board, seed(1), () => 0);
  const { col, row } = cellPosition(board, placed);
  assert.equal(Math.abs(col - 3) + Math.abs(row - 4), 1, "obok nasionka");
  const empty = createBoard(BOARD);
  assert.equal(
    spawnNear(empty, seed(1), () => 0),
    0,
  );
  game = createGame({ state: at("goats"), random: queue(0, 0.9, 0.99) });
  game.board.cells.fill(null);
  game.board.cells[0] = seed(1);
  const index = game.tapPot();
  assert.ok(index === 1 || index === BOARD.cols, `nasionko obok pola 0, a jest na ${index}`);

  // Kompostownia: 2 × liście za kompost; Krzyżówkarium: hybryda × 1,5.
  game = createGame({ state: at("cross"), random: queue(0) });
  game.board.cells.fill(null);
  game.board.cells[5] = { chain: "monstera", level: 3 };
  game.compost(5);
  assert.equal(game.state.leaves, COMPOST_LEAVES[3] * PERKS.compostFactor);
  game.board.cells[0] = { chain: "monstera", level: 5 };
  game.board.cells[1] = { chain: "pilea", level: 5 };
  game.move(0, 1);
  assert.equal(game.state.leaves, COMPOST_LEAVES[3] * 2 + Math.round(HYBRIDS.monpilea.leaves * PERKS.hybridFactor));

  // Zamówienia: Laboratorium Pyłku (+1 gwiazdka za poziom 4–5 i hybrydę), Sowie Centrum (liście × 1,5).
  const big = { chain: "pilea", level: 4, count: 1 };
  assert.deepEqual(orderReward(big, stepsThrough("goats")), { leaves: ORDERS.leaves[4], stars: 2 });
  assert.deepEqual(orderReward(big, stepsThrough("pollen")), { leaves: ORDERS.leaves[4], stars: 3 });
  assert.deepEqual(orderReward({ chain: "monstera", level: 2, count: 1 }, stepsThrough("pollen")), {
    leaves: ORDERS.leaves[2],
    stars: 1,
  });
  assert.deepEqual(orderReward(big, RENOVATION_STEPS), { leaves: Math.round(ORDERS.leaves[4] * 1.5), stars: 3 });

  // Zapis: odnowa zostaje (od P5.0 bez górnej granicy — zapis nowszej wersji z większą liczbą pomieszczeń nie traci
  // postępu), ujemna — 0; ładunki do pojemności doniczki.
  const saved = JSON.parse(JSON.stringify({ ...at("potting"), savedAt: 1000 }));
  saved.pot.charges = 99;
  assert.equal(loadState(saved, 1000).renovation, 3);
  assert.equal(loadState(saved, 1000).pot.charges, POT.max + PERKS.potBonus);
  const beyond = loadState({ ...saved, renovation: 999 }, 1000);
  assert.equal(beyond.renovation, 999);
  assert.equal(renovation(beyond.renovation).room, null, "wszystko odnowione");
  assert.ok(RENOVATION_STEPS < 999);
  assert.equal(loadState({ ...saved, renovation: -4 }, 1000).renovation, 0);
  // Kącik Drzemki: doniczka ładuje się, gdy gra jest zamknięta (bez niego — nie).
  const sleepy = { ...JSON.parse(JSON.stringify(at("nap"))), savedAt: 0 };
  sleepy.pot = { charges: 0, progress: 0 };
  assert.equal(loadState(sleepy, 10_000).pot.charges, Math.floor(10 / PERKS.regenSeedling));
  const awake = { ...JSON.parse(JSON.stringify(at("pollen"))), savedAt: 0 };
  awake.pot = { charges: 0, progress: 0 };
  assert.equal(loadState(awake, 10_000).pot.charges, 0);
});

test("ułatwienia nowych pomieszczeń (P5.3): Palmiarnia, Pasieka, Herbaciarnia, Obserwatorium, Motylarnia, Ogród na dachu", () => {
  const at = (id) => ({ ...defaultState(0), renovation: stepsThrough(id) });
  // Palmiarnia: doniczka +2 (razem z Doniczarnią +4).
  assert.equal(potMax(at("palm")), POT.max + PERKS.potBonus + PERKS.palmBonus);
  // Obserwatorium: diamentowe i tęczowe zamówienia — gwiazdka więcej.
  const diamond = { chain: "monstera", level: 6, count: 1 };
  const plain = orderReward(diamond, stepsThrough("tea"));
  assert.equal(orderReward(diamond, stepsThrough("stars")).stars, plain.stars + PERKS.starStars);
  const golden = { chain: "monstera", level: 5, count: 1 };
  assert.equal(orderReward(golden, stepsThrough("stars")).stars, orderReward(golden, stepsThrough("tea")).stars);
  // Pasieka: kompost złotej i wyższej rośliny daje gwiazdkę (hybrydy i niższe — nie).
  const bees = createGame({ state: at("bees"), random: queue(0) });
  bees.board.cells.fill(null);
  bees.board.cells[0] = seed(5);
  bees.board.cells[1] = seed(4);
  bees.board.cells[2] = { chain: "monpilea", level: 1 };
  const stars = bees.state.stars;
  bees.compost(0);
  bees.compost(1);
  bees.compost(2);
  assert.equal(bees.state.stars, stars + PERKS.beeStars);
  assert.deepEqual(
    bees.takeEvents().map((event) => event.stars),
    [1, 0, 0],
  );
  // Herbaciarnia: zaproszenie do basenu co 4 zamówienia; Motylarnia: kózka co 3. zamówienie.
  const tea = createGame({ state: at("butterflies"), random: queue(0) });
  tea.board.cells.fill(null);
  const invites = [];
  const goats = [];
  for (let order = 1; order <= 12; order += 1) {
    tea.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
    tea.board.cells[62] = seed(1);
    tea.deliver(0);
    const events = tea.takeEvents();
    if (events.some((event) => event.type === "poolReady")) invites.push(order);
    if (events.some((event) => event.type === "goat")) goats.push(order);
    tea.state.poolReady = false;
    tea.board.cells = tea.board.cells.map((item) => (item?.goat ? null : item));
  }
  assert.deepEqual(invites, [4, 8, 12]);
  assert.deepEqual(goats, [2, 5, 8, 11]);
  // Ogród na dachu: wybrane nasiona (także dawnych roślin spoza okna doniczki); zapis wyboru.
  const roof = { ...at("roof"), stats: { ...defaultState(0).stats, merges: 400 }, seedChoice: "pilea" };
  const game = createGame({ state: roof, random: queue(0.999) });
  const index = game.tapPot();
  assert.equal(game.board.cells[index].chain, "pilea");
  const before = { ...at("cross"), stats: { ...defaultState(0).stats, merges: 400 }, seedChoice: "pilea" };
  const plainGame = createGame({ state: before, random: queue(0.999, 0.999) });
  assert.equal(plainGame.board.cells[plainGame.tapPot()].chain, "baobab", "bez Ogrodu na dachu — losowanie");
  assert.equal(loadState(JSON.parse(JSON.stringify(roof)), 0).seedChoice, "pilea");
  assert.equal(loadState({ ...JSON.parse(JSON.stringify(roof)), seedChoice: "monpilea" }, 0).seedChoice, null);
  assert.equal(loadState({ ...JSON.parse(JSON.stringify(roof)), seedChoice: "dab" }, 0).seedChoice, null);
});

test("Kram ogrodnika (P5.4): pełna doniczka, gwiazdka, kózki i ozdoby za liście; brak liści, pełna doniczka, zapis", () => {
  assert.deepEqual(
    KRAM.map((offer) => offer.id),
    ["doniczka", "gwiazdka", "taran", "dzoker", "lampki", "motyle"],
  );
  for (const offer of KRAM) assert.ok(offer.cost > 0 && offer.name && offer.text, offer.id);
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  const price = (id) => KRAM.find((offer) => offer.id === id).cost;
  // Za mało liści: zdarzenie z brakującą liczbą, nic się nie zmienia.
  game.state.leaves = 10;
  assert.equal(game.buyKram("gwiazdka"), null);
  assert.deepEqual(game.takeEvents(), [{ type: "kramMissing", id: "gwiazdka", need: price("gwiazdka") - 10 }]);
  // Pełna doniczka: przy pełnej — nic; po zużyciu ładunków — znowu pełna.
  game.state.leaves = 5000;
  assert.equal(game.buyKram("doniczka"), null);
  assert.deepEqual(game.takeEvents(), [{ type: "kramFull", id: "doniczka" }]);
  game.state.pot.charges = 2;
  assert.deepEqual(game.buyKram("doniczka"), { id: "doniczka", index: -1 });
  assert.equal(game.state.pot.charges, POT.max);
  assert.equal(game.state.leaves, 5000 - price("doniczka"));
  // Gwiazdka odnowy.
  const stars = game.state.stars;
  game.buyKram("gwiazdka");
  assert.equal(game.state.stars, stars + 1);
  // Kózka na wolnej półce (pełna plansza — nie).
  const bought = game.buyKram("dzoker");
  assert.deepEqual(game.board.cells[bought.index], { goat: "dzoker" });
  assert.deepEqual(game.state.cells[bought.index], { goat: "dzoker" }, "stan zsynchronizowany");
  game.board.cells = game.board.cells.map((item) => item || seed(7));
  game.takeEvents();
  const leaves = game.state.leaves;
  assert.equal(game.buyKram("taran"), null);
  assert.equal(game.takeEvents().at(-1).type, "boardFull");
  assert.equal(game.state.leaves, leaves, "bez wolnej półki liście zostają");
  // Ozdoba — raz; zapis i wczytanie (nieznane ozdoby z nowszej wersji też zostają).
  assert.ok(game.buyKram("lampki"));
  assert.equal(game.buyKram("lampki"), null, "drugi raz — nie");
  assert.equal(game.state.leaves, leaves - price("lampki"));
  assert.equal(game.state.stats.kram, 4, "doniczka, gwiazdka, Dżoker, lampki");
  const saved = JSON.parse(JSON.stringify({ ...game.state, decor: { ...game.state.decor, fontanna: true, zle: 1 } }));
  assert.deepEqual(loadState(saved, 0).decor, { lampki: true, fontanna: true });
  assert.deepEqual(loadState({ ...saved, decor: "x" }, 0).decor, {});
  assert.deepEqual(defaultState(0).decor, {});
});

test("przeszkody na planszy: karteczka zamraża roślinę, telefon i skrzynia zajmują pole, zapis warstwy", () => {
  const board = createBoard({
    ...BOARD,
    cells: [seed(1), seed(1), null, seed(2)],
    blocks: [{ type: "note", hits: 1 }, null, { type: "crate" }, { type: "phone" }, { type: "palma" }],
  });
  assert.deepEqual(board.blocks.slice(0, 5), [{ type: "note", hits: 1 }, null, { type: "crate", hits: 0 }, null, null]);
  assert.deepEqual(board.cells[3], seed(2), "przeszkoda zajmująca pole z rośliną znika, roślina zostaje");
  assert.equal(moveItem(board, 0, 1).type, "none", "roślina pod karteczką się nie rusza");
  assert.equal(moveItem(board, 1, 0).type, "none", "na karteczkę nic nie spada");
  assert.equal(moveItem(board, 1, 2).type, "none", "ani na skrzynię");
  assert.equal(emptyCells(board).includes(2), false);
  assert.equal(mergeablePairs(board), 0, "nasionko pod karteczką się nie liczy");
  assert.equal(exits(board).notes, 1);
  const game = createGame({
    state: { ...defaultState(0), cells: board.cells, blocks: board.blocks },
    random: queue(0),
  });
  assert.equal(game.compost(0), null, "pod karteczką — bez kompostu");
  game.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
  assert.deepEqual(game.orderCells(0), [1], "do zamówienia tylko nasionko bez karteczki");
  // Stuknięcia odklejają karteczkę (3 razy; jedno już było).
  assert.equal(game.tapBlock(0), "note");
  assert.deepEqual(game.takeEvents(), [{ type: "noteTap", index: 0, left: 1 }]);
  game.tapBlock(0);
  assert.deepEqual(game.takeEvents(), [{ type: "noteGone", index: 0 }]);
  assert.equal(game.state.blocks[0], null);
  assert.equal(game.tapBlock(2), "crate");
  assert.deepEqual(game.takeEvents(), [{ type: "blockInfo", index: 2, block: "crate" }]);
  // Zapis i wczytanie zachowują warstwę przeszkód i licznik telefonu.
  const loaded = loadState(JSON.parse(JSON.stringify({ ...game.state, phoneMoves: 7 })), 0);
  assert.deepEqual(loaded.blocks[2], { type: "crate", hits: 0 });
  assert.equal(loaded.phoneMoves, 7);
  assert.equal(loadState({ ...loaded, phoneMoves: 99 }, 0).phoneMoves, OBSTACLES.ringEvery - 1);
});

test("Pracu i Amic: telefon po zamówieniach dzwoni co 10 ruchów, połączenia obok usuwają przeszkody, skrzynie z doniczki", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  game.state.stats.orders = OBSTACLES.phoneFrom - 1;
  game.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
  game.board.cells[62] = seed(1);
  game.deliver(0);
  const phone = game.takeEvents().find((event) => event.type === "phone");
  assert.ok(phone, "telefon Pracu po 4. zamówieniu");
  assert.deepEqual(game.board.blocks[phone.index], { type: "phone", hits: 0 });
  // Dziesięć ruchów (przenoszenie tam i z powrotem) — dzwonek i karteczka obok telefonu na polu z rośliną.
  game.board.blocks.fill(null);
  game.board.blocks[24] = { type: "phone", hits: 0 };
  game.board.cells[10] = seed(3);
  game.board.cells[40] = seed(4);
  for (let step = 0; step < OBSTACLES.ringEvery - 1; step += 1) game.move(step % 2 ? 41 : 40, step % 2 ? 40 : 41);
  assert.equal(game.state.phoneMoves, OBSTACLES.ringEvery - 1);
  game.takeEvents();
  game.move(41, 40);
  const note = game.takeEvents().find((event) => event.type === "note");
  assert.deepEqual(note, { type: "note", index: 10, from: 24 }, "karteczka na roślinie w promieniu 2");
  assert.equal(game.state.phoneMoves, 0);
  // Połączenie obok: karteczka znika, telefon dostaje uderzenie; drugie połączenie wyłącza telefon.
  game.board.cells[17] = seed(1);
  game.board.cells[16] = seed(1);
  game.move(16, 17);
  let events = game.takeEvents();
  assert.ok(events.some((event) => event.type === "noteGone" && event.index === 10));
  assert.ok(events.some((event) => event.type === "blockHit" && event.index === 24 && event.left === 1));
  game.board.cells[23] = seed(2);
  game.move(17, 23);
  events = game.takeEvents();
  assert.ok(events.some((event) => event.type === "phoneGone" && event.index === 24));
  assert.equal(game.state.blocks[24], null);
  // Skrzynia Amic z doniczki (od 3 zamówień): dwa połączenia obok ją otwierają — liście i gwiazdka.
  const amic = createGame({ state: { ...defaultState(0) }, random: queue(0, 0) });
  amic.board.cells.fill(null);
  amic.state.stats.orders = OBSTACLES.crateFrom;
  const crate = amic.tapPot();
  assert.deepEqual(amic.board.blocks[crate], { type: "crate", hits: 0 });
  assert.equal(amic.state.pot.charges, POT.max - 1);
  assert.equal(amic.takeEvents()[0].type, "crate");
  amic.board.blocks.fill(null);
  amic.board.blocks[30] = { type: "crate", hits: 0 };
  amic.board.cells[31] = seed(1);
  amic.board.cells[32] = seed(1);
  amic.move(32, 31);
  amic.board.cells[32] = seed(2);
  const stars = amic.state.stars;
  amic.move(32, 31);
  const open = amic.takeEvents().find((event) => event.type === "crateOpen");
  assert.deepEqual(open, {
    type: "crateOpen",
    index: 30,
    goat: "skoczek",
    leaves: OBSTACLES.crateLeaves,
    stars: OBSTACLES.crateStars,
  });
  assert.equal(amic.state.stars, stars + OBSTACLES.crateStars);
  assert.equal(amic.state.blocks[30], null);
  assert.deepEqual(amic.state.cells[30], { goat: "skoczek" }, "w skrzyni kózka");
});

test("kózki: przedmioty na planszy (nie łączą się, zapis), Taran na przeszkodzie, Dżoker z rośliną", () => {
  assert.deepEqual(Object.keys(GOATS), ["skoczek", "zjadaczka", "dzoker", "sprezynka", "taran"]);
  const board = createBoard({ ...BOARD, cells: [{ goat: "skoczek" }, { goat: "skoczek" }, { goat: "koza-x" }] });
  assert.deepEqual(board.cells.slice(0, 3), [{ goat: "skoczek" }, { goat: "skoczek" }, null]);
  assert.equal(itemName(board.cells[0]), "Kózka Skoczek");
  assert.equal(mergeablePairs(board), 0, "kózki się nie łączą");
  assert.equal(moveItem(board, 0, 1).type, "swap");
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  // Taran na kanister: kanister znika, kózka zużyta.
  game.board.cells[0] = { goat: "taran" };
  game.board.blocks[5] = { type: "canister", hits: 0 };
  assert.deepEqual(game.move(0, 5), { type: "goat" });
  assert.equal(game.board.blocks[5], null);
  assert.equal(game.board.cells[0], null);
  assert.deepEqual(
    game.takeEvents().map((event) => event.type),
    ["canisterGone", "goatUsed"],
  );
  assert.equal(game.state.stats.goats, 1);
  // Taran na skrzynię: skrzynia się otwiera (kózka w środku).
  game.board.cells[1] = { goat: "taran" };
  game.board.blocks[8] = { type: "crate", hits: 1 };
  game.move(1, 8);
  assert.ok(game.board.cells[8]?.goat, "z otwartej skrzyni wychodzi kózka");
  // Bez przeszkody Taran po prostu się przenosi.
  game.board.cells[2] = { goat: "taran" };
  assert.equal(game.move(2, 3).type, "move");
  // Dżoker na roślinę i roślina na Dżokera: roślina rośnie, liczy się jak połączenie.
  game.board.cells[10] = { goat: "dzoker" };
  game.board.cells[11] = { chain: "pilea", level: 2 };
  const merges = game.state.stats.merges;
  game.takeEvents();
  game.move(10, 11);
  assert.deepEqual(game.board.cells[11], { chain: "pilea", level: 3 });
  assert.equal(game.board.cells[10], null);
  assert.equal(game.state.stats.merges, merges + 1);
  assert.ok(game.takeEvents().some((event) => event.type === "merge" && event.leaves === MERGE_LEAVES[3]));
  game.board.cells[20] = { goat: "dzoker" };
  game.board.cells[21] = { chain: "kaktus", level: 4 };
  game.move(21, 20);
  assert.deepEqual(game.board.cells[20], { chain: "kaktus", level: 5 });
  // Dżoker ze złotą rośliną — diamentowa (od P5.1); ze szczytem łańcucha (tęczowa) — tylko zamiana.
  game.board.cells[22] = { goat: "dzoker" };
  game.board.cells[23] = { chain: "kaktus", level: 5 };
  game.move(22, 23);
  assert.deepEqual(game.board.cells[23], { chain: "kaktus", level: 6 });
  game.board.cells[30] = { goat: "dzoker" };
  game.board.cells[31] = { chain: "kaktus", level: 7 };
  assert.equal(game.move(30, 31).type, "swap");
  // Zapis zachowuje kózki.
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(game.state)), 0).cells[31], { goat: "dzoker" });
});

test("kózki stukane: Skoczek łączy pary, Zjadaczka zjada karteczki w rzędzie i kolumnie, Sprężynka podnosi rośliny wokół", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  // Skoczek: trzy pary (z czterech) — najwyżej `jumpPairs`.
  game.board.cells[0] = { goat: "skoczek" };
  for (const index of [10, 11, 20, 21, 30, 31, 40, 41]) game.board.cells[index] = seed(1);
  assert.deepEqual(game.useGoat(0), { goat: "skoczek", count: GOAT_RULES.jumpPairs });
  assert.equal(game.board.cells.filter((item) => item?.level === 2).length, 3);
  assert.equal(game.board.cells[0], null);
  // Bez par Skoczek czeka (nie znika).
  game.board.cells.fill(null);
  game.board.cells[0] = { goat: "skoczek" };
  game.takeEvents();
  assert.equal(game.useGoat(0), null);
  assert.deepEqual(game.takeEvents(), [{ type: "goatIdle", index: 0, goat: "skoczek" }]);
  assert.deepEqual(game.board.cells[0], { goat: "skoczek" });
  // Zjadaczka na polu 24 (kolumna 3, rząd 3): karteczki w rzędzie 3 i kolumnie 3 znikają, inne zostają.
  game.board.cells[24] = { goat: "zjadaczka" };
  for (const index of [21, 27, 3, 59, 0 + 8]) game.board.blocks[index] = { type: "note", hits: 0 };
  assert.deepEqual(game.useGoat(24), { goat: "zjadaczka", count: 4 });
  assert.deepEqual(game.board.blocks[8], { type: "note", hits: 0 });
  assert.equal(game.board.blocks[21], null);
  // Sprężynka na polu 32: rośliny wokół rosną (hybryda, szczyt i roślina pod karteczką — nie).
  game.board.cells[32] = { goat: "sprezynka" };
  game.board.cells[24] = seed(1);
  game.board.cells[25] = { chain: "pilea", level: 3 };
  game.board.cells[31] = { chain: "monpilea", level: 1 };
  game.board.cells[33] = seed(7);
  game.board.cells[39] = seed(2);
  game.board.blocks[39] = { type: "note", hits: 0 };
  assert.deepEqual(game.useGoat(32), { goat: "sprezynka", count: 2 });
  assert.deepEqual(game.board.cells[24], seed(2));
  assert.deepEqual(game.board.cells[25], { chain: "pilea", level: 4 });
  assert.deepEqual(game.board.cells[39], seed(2));
  // Dżoker stuknięty — tylko podpowiedź.
  game.board.cells[50] = { goat: "dzoker" };
  game.takeEvents();
  assert.equal(game.useGoat(50), null);
  assert.deepEqual(game.takeEvents(), [{ type: "goatHint", index: 50, goat: "dzoker" }]);
});

test("kózki z zamówień, kanister Amic i Taran zawsze, gdy stoi kanister", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  game.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
  game.board.cells[62] = seed(1);
  game.state.stats.orders = GOAT_RULES.orderAt - 1;
  game.deliver(0);
  const goat = game.takeEvents().find((event) => event.type === "goat");
  assert.equal(goat.from, "puszczyk");
  assert.deepEqual(game.board.cells[goat.index], { goat: goat.goat });
  // Kanister po 8. zamówieniu; kolejna kózka to Taran (bo stoi kanister, a Tarana nie ma).
  game.board.cells.fill(null);
  game.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
  game.board.cells[62] = seed(1);
  game.state.stats.orders = OBSTACLES.canisterFrom - 1;
  game.deliver(0);
  const canister = game.takeEvents().find((event) => event.type === "canister");
  assert.deepEqual(game.board.blocks[canister.index], { type: "canister", hits: 0 });
  game.state.orders[0] = { neighbor: "puszczyk", chain: "monstera", level: 1, count: 1 };
  game.board.cells[61] = seed(1);
  game.state.stats.orders = GOAT_RULES.orderEvery + GOAT_RULES.orderAt - 1;
  game.deliver(0);
  assert.equal(game.takeEvents().find((event) => event.type === "goat").goat, "taran");
  // Kanister nie daje wyjścia i nie znika od połączeń obok.
  const board = createBoard(BOARD);
  board.blocks[0] = { type: "canister", hits: 0 };
  assert.equal(exits(board).empty, 62);
  const amic = createGame({ state: defaultState(0), random: queue(0) });
  amic.board.cells.fill(null);
  amic.board.blocks[0] = { type: "canister", hits: 0 };
  for (let round = 0; round < 3; round += 1) {
    amic.board.cells[1] = seed(1);
    amic.board.cells[2] = seed(1);
    amic.move(2, 1);
  }
  assert.deepEqual(amic.board.blocks[0], { type: "canister", hits: 0 });
});

test("Basen Humbaka: runda 45 s, punkty z mnożnikiem za szybkie połączenia, plusk na szczycie, darmowa doniczka", () => {
  const pool = createPool({ merges: 0, random: queue(0) });
  assert.equal(pool.state.time, POOL.seconds);
  assert.equal(pool.board.cells.filter(Boolean).length, POOL.startItems);
  assert.ok(pool.board.cells.filter(Boolean).every((item) => item.chain === "monstera" && item.level <= 2));
  pool.board.cells.fill(null);
  // Połączenia: 2 → 20 pkt; drugie w oknie mnożnika — ×1,5.
  pool.board.cells[0] = seed(1);
  pool.board.cells[1] = seed(1);
  pool.board.cells[2] = seed(1);
  pool.board.cells[3] = seed(1);
  pool.move(0, 1);
  assert.equal(pool.state.score, mergePoints(2));
  pool.update(1);
  pool.move(2, 3);
  assert.equal(pool.state.combo, 1 + POOL.comboStep);
  assert.equal(pool.state.score, mergePoints(2) + mergePoints(2, 1.5));
  // Po przerwie dłuższej niż okno mnożnik wraca do 1.
  pool.update(POOL.comboWindow + 0.1);
  assert.equal(pool.state.combo, 1);
  // Szczyt łańcucha: plusk — roślina znika, premia.
  pool.board.cells[10] = seed(4);
  pool.board.cells[11] = seed(4);
  const before = pool.state.score;
  pool.takeEvents();
  pool.move(10, 11);
  assert.equal(pool.board.cells[11], null);
  assert.equal(pool.state.score, before + mergePoints(5) + POOL.splashPoints);
  assert.deepEqual(
    pool.takeEvents().map((event) => event.type),
    ["merge", "splash"],
  );
  // Darmowa doniczka (bez ładunków) i koniec rundy.
  for (let count = 0; count < 20; count += 1) assert.ok(pool.spawn() >= 0);
  pool.update(POOL.seconds);
  assert.equal(pool.state.over, true);
  assert.deepEqual(pool.takeEvents().at(-1), { type: "end", score: pool.state.score });
  assert.equal(pool.spawn(), -1);
  assert.equal(pool.move(1, 2).type, "none");
  // Nagroda.
  assert.deepEqual(poolReward(0), { goats: 1, leaves: 0, stars: 1 });
  assert.deepEqual(poolReward(650), { goats: 2, leaves: 65, stars: 1 });
  assert.deepEqual(poolReward(1300), { goats: 3, leaves: 130, stars: 2 });
});

test("Basen Humbaka w grze: zaproszenie co 5 zamówień, rekord, nagroda i zapis", () => {
  const game = createGame({ state: defaultState(0), random: queue(0) });
  game.board.cells.fill(null);
  game.state.stats.orders = POOL.every - 1;
  game.state.orders[1] = { neighbor: "plomykowka", chain: "monstera", level: 1, count: 1 };
  game.board.cells[62] = seed(1);
  game.deliver(1);
  assert.ok(game.takeEvents().some((event) => event.type === "poolReady"));
  assert.equal(game.state.poolReady, true);
  const first = game.finishPool(700);
  assert.equal(first.record, true);
  assert.equal(first.goats.length, 2);
  assert.ok(first.goats.every(({ index, goat }) => game.board.cells[index]?.goat === goat));
  assert.equal(game.state.poolBest, 700);
  assert.equal(game.state.poolReady, false);
  assert.equal(game.state.stats.pools, 1);
  assert.equal(game.state.leaves, ORDERS.leaves[1] + 70);
  const second = game.finishPool(300);
  assert.equal(second.record, false);
  assert.equal(game.state.poolBest, 700);
  const events = game.takeEvents().filter((event) => event.type === "poolDone");
  assert.equal(events.length, 2);
  assert.equal(events[1].best, 700);
  // Zapis: zaproszenie i rekord zostają; niepoprawne wartości — domyślne.
  const saved = JSON.parse(JSON.stringify({ ...game.state, poolReady: true }));
  assert.equal(loadState(saved, 0).poolReady, true);
  assert.equal(loadState(saved, 0).poolBest, 700);
  assert.equal(loadState({ ...saved, poolReady: "tak", poolBest: -3 }, 0).poolReady, false);
  assert.equal(loadState({ ...saved, poolReady: "tak", poolBest: -3 }, 0).poolBest, 0);
});

test("pakiet startowy z dawnej Szklarni: liście, pierwsze pomieszczenia, gwiazdki i kózka — tylko raz", () => {
  assert.equal(starterPack(null), null);
  assert.equal(starterPack("x"), null);
  assert.deepEqual(starterPack({ leaves: 25, rooms: [{ type: "potting" }] }), {
    leaves: 1,
    rooms: 1,
    renovation: ROOMS[0].steps.length,
    stars: 0,
    goats: 0,
  });
  const rich = {
    leaves: 900,
    lifetimeLeaves: 99_000,
    rooms: ["potting", "grow", "water", "cross", "nap"].map((type) => ({ type })),
    discovered: ["monstera", "monpilea", "alopaproc", "goldleaf"],
    stats: { hybrids: 2 },
  };
  assert.deepEqual(starterPack(rich), {
    leaves: 2000,
    rooms: 3,
    renovation: ROOMS[0].steps.length + ROOMS[1].steps.length + ROOMS[2].steps.length,
    stars: 6,
    goats: 1,
  });
  const game = createGame({ state: defaultState(0), random: queue(0) });
  assert.equal(game.state.starter, false);
  const pack = game.applyStarter(rich);
  assert.equal(game.state.starter, true);
  assert.equal(game.state.leaves, 2000);
  assert.equal(game.state.stars, 6);
  assert.equal(game.state.renovation, 10);
  assert.equal(game.state.pot.charges, POT.max + PERKS.potBonus, "pełna, powiększona doniczka");
  assert.equal(game.board.cells.filter((item) => item?.goat === "dzoker").length, 1);
  assert.deepEqual(game.takeEvents().at(-1), { type: "starter", ...pack });
  assert.equal(game.applyStarter(rich), null, "drugi raz — nic");
  assert.equal(game.state.leaves, 2000);
  // Bez dawnego stanu: znacznik ustawiony, bez nagrody; zapis i wczytanie zachowują znacznik i samouczek.
  const fresh = createGame({ state: defaultState(0), random: queue(0) });
  assert.equal(fresh.applyStarter(undefined), null);
  assert.equal(fresh.state.starter, true);
  const loaded = loadState(JSON.parse(JSON.stringify({ ...fresh.state, tutorialDone: true })), 0);
  assert.equal(loaded.starter, true);
  assert.equal(loaded.tutorialDone, true);
  assert.equal(loadState({ ...loaded, tutorialDone: "tak" }, 0).tutorialDone, false);
});

test("samouczek: 5 kroków — akcje zaliczają się same (od wejścia w krok), „Dalej” w krokach informacyjnych, pominięcie", () => {
  assert.equal(TUTORIAL_STEPS.length, 5);
  const state = defaultState(0);
  const shown = [];
  let done = 0;
  const tutorial = createTutorial({ state, onStep: (step) => shown.push(step?.id ?? null), onDone: () => (done += 1) });
  assert.deepEqual(tutorial.progress().step, 1);
  tutorial.next(state);
  assert.equal(tutorial.progress().id, "polacz", "krok z akcją nie przechodzi przyciskiem");
  state.stats.merges += 1;
  tutorial.update(state);
  assert.equal(tutorial.progress().id, "doniczka");
  state.stats.merges += 1;
  tutorial.update(state);
  assert.equal(tutorial.progress().id, "doniczka", "liczy się doniczka, nie kolejne połączenia");
  state.stats.spawns += 1;
  tutorial.update(state);
  assert.equal(tutorial.progress().id, "zamowienie");
  tutorial.next(state);
  assert.equal(tutorial.progress().id, "gwiazdki", "zamówienie można pominąć przyciskiem");
  tutorial.next(state);
  tutorial.next(state);
  assert.equal(tutorial.progress(), null);
  assert.equal(done, 1);
  assert.deepEqual(shown, ["polacz", "doniczka", "zamowienie", "gwiazdki", "pomocnicy", null]);
  const skipped = createTutorial({ state, onDone: () => (done += 1) });
  skipped.skip();
  skipped.skip();
  assert.equal(done, 2);
});
