// Wypluffki (Analiza 7b): portfel w SowieCloud (`cloud.bank`, MemoryBackend) i katalog z zasadami
// (shared/meta/wypluffki.js). Testy reguł Firestore portfela — tests/rules/firestore-rules.test.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import {
  CATALOG,
  CODE_ALPHABET,
  CODE_PATTERN,
  DAILY_DISCOUNT,
  EGG,
  KINDS,
  MAX_PENDING,
  PACKAGES,
  RARITY,
  VIP_LEVELS,
  MYTHIC_PALETTES,
  READY_IDS,
  buyEgg,
  buyItem,
  canBuy,
  dailyOfferId,
  drawEgg,
  eggPool,
  forSale,
  isForSale,
  generateCode,
  isReady,
  isRepeatable,
  itemById,
  eventRewards,
  ownedIds,
  packSize,
  priceFor,
  requestTopUp,
  skinColors,
  stockItems,
  stockKey,
  stockLabel,
  stockOf,
  useStock,
  vipLevel,
} from "../../shared/meta/wypluffki.js";

const require = createRequire(import.meta.url);
const {
  MemoryBackend,
  createCloud,
  checkAdminPassword,
  normalizeWallet,
  PATHS,
  DEVICE_KEY,
  WALLET_CODE,
} = require("../../shared/sowie-cloud.js");

const platform = {
  GAME_REGISTRY: [],
  COSMETICS: { none: {}, bow: {} },
  DEFAULT_SETTINGS: {},
  DEFAULT_MISSIONS: {},
  DEFAULT_STATS: {},
};

// Pamięć urządzenia z wpisem `device`.
function storage(device = { unlocked: true, deviceId: "d-test01" }) {
  const map = new Map([[DEVICE_KEY, JSON.stringify(device)]]);
  return { map, getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, value) };
}

// SowieCloud z pamięciowym zapleczem (portfel) i stanem sieci `online`.
function makeCloud({ backend = new MemoryBackend({ now: () => 1_000 }), device, online = () => true } = {}) {
  const store = storage(device);
  const cloud = createCloud({
    platform,
    storage: store,
    connect: async () => backend,
    now: () => 1_000,
    isOnline: online,
    logError: (...args) => {
      throw new Error(args.map(String).join(" "));
    },
  });
  return { cloud, backend, store };
}

// Logowanie admina; `walletDoc` — portfel, `historyDocs` — wpisy historii portfela.
const admin = (cloud) => assert.equal(cloud.bank.unlockAdmin(" KoziAdmin "), true);
const walletDoc = (backend) => backend.docs.get(PATHS.wallet);
const historyDocs = (backend) =>
  [...backend.docs.entries()].filter(([path]) => path.startsWith(`${PATHS.walletHistory}/`)).map(([, data]) => data);

// --- hasło i normalizacja ---------------------------------------------------------------------

test("hasło admina „KoziAdmin”: bez wielkości liter i spacji na końcach", () => {
  for (const ok of ["KoziAdmin", "koziadmin", " KOZIADMIN ", "koziAdmin\n"]) assert.equal(checkAdminPassword(ok), true);
  for (const bad of ["kozi admin", "huhu", "", null, "koziadmin!"]) assert.equal(checkAdminPassword(bad), false);
});

test("normalizeWallet: liczby całkowite ≥ 0, dziennik zakupów, nieznane pola zostają", () => {
  const wallet = normalizeWallet({
    saldo: "12.7",
    doladowano: -5,
    kupione: { "skorka:zlota": { at: 5, cena: 1499 }, "stroj:pirat": null },
    promocja: { procent: 150, do: 99 },
    zNowszejWersji: { x: 1 },
  });
  assert.equal(wallet.saldo, 12);
  assert.equal(wallet.doladowano, 0);
  assert.deepEqual(wallet.kupione["skorka:zlota"], { at: 5, cena: 1499 });
  assert.deepEqual(wallet.kupione["stroj:pirat"], { at: 0, cena: 0 });
  assert.deepEqual(wallet.promocja, { procent: 90, do: 99 });
  assert.deepEqual(wallet.zNowszejWersji, { x: 1 });
  assert.equal(normalizeWallet(null).saldo, 0);
  assert.equal(normalizeWallet({ ostatnieDoladowanie: { kwota: 5 } }).ostatnieDoladowanie.kod, null);
});

test("normalizeWallet (2026-12-01): zapasy — klucze jak id rzeczy, liczby całkowite ≥ 0, brak pola — pusta mapa", () => {
  assert.deepEqual(normalizeWallet({ saldo: 5 }).zapasy, {});
  assert.deepEqual(
    normalizeWallet({ zapasy: { "trojki:ruchy": "15.8", "farma:nasiona-kalafior": -2, "zły klucz": 9 } }).zapasy,
    { "trojki:ruchy": 15, "farma:nasiona-kalafior": 0 },
  );
});

// --- panel admina ---------------------------------------------------------------------------------

test("bez hasła admina operacje panelu są odrzucane; „Wyloguj” zapomina panel na urządzeniu", async () => {
  const { cloud, store } = makeCloud();
  assert.deepEqual(await cloud.bank.create({ prezent: 500 }), { ok: false, reason: "admin" });
  assert.equal(cloud.bank.unlockAdmin("huhu"), false);
  admin(cloud);
  assert.equal(JSON.parse(store.map.get(DEVICE_KEY)).admin, true);
  cloud.bank.lockAdmin();
  assert.equal(cloud.bank.isAdmin(), false);
});

test("hasło admina odblokowuje też połączenie na nowym urządzeniu (bez hasła gracza)", async () => {
  const { cloud } = makeCloud({ device: { unlocked: false, deviceId: "d-admin1" } });
  assert.equal(cloud.isReady(), false);
  admin(cloud);
  await cloud.ready;
  assert.equal(cloud.isReady(), true);
});

test("założenie portfela z prezentem powitalnym: saldo, wpis w historii, drugi raz — „istnieje”", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  const result = await cloud.bank.create({ prezent: 500, notka: "Witamy w Sowim Banku!" });
  assert.equal(result.ok, true);
  const wallet = walletDoc(backend);
  assert.equal(wallet.saldo, 500);
  assert.equal(wallet.doladowano, 500);
  assert.equal(wallet.wydano, 0);
  assert.deepEqual(wallet.kupione, {});
  assert.equal(wallet.ostatnieDoladowanie.notka, "Witamy w Sowim Banku!");
  assert.deepEqual(
    historyDocs(backend).map(({ zmiana, saldoPo, rodzaj }) => ({ zmiana, saldoPo, rodzaj })),
    [{ zmiana: 500, saldoPo: 500, rodzaj: "doladowanie" }],
  );
  assert.deepEqual(await cloud.bank.create({}), { ok: false, reason: "istnieje" });
});

test("doładowanie z prośby: zatwierdzenie tylko raz (podwójne stuknięcie nie doładuje dwa razy), bonus z pakietu", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({});
  const request = await cloud.bank.requestTopUp({ kod: "HU-7F3K-2Q", pakiet: "startowy", kwota: 300 });
  assert.equal(request.ok, true);
  await cloud.flush();
  const [first, second] = await Promise.all([
    cloud.bank.topUp({ kwota: 300, kod: "HU-7F3K-2Q", notka: "Piękne hu-hu", bonus: ["stroj:nowicjusz"] }),
    cloud.bank.topUp({ kwota: 300, kod: "HU-7F3K-2Q", bonus: ["stroj:nowicjusz"] }),
  ]);
  assert.equal(first.ok, true);
  assert.deepEqual(second, { ok: false, reason: "zalatwione" });
  const wallet = walletDoc(backend);
  assert.equal(wallet.saldo, 300);
  assert.deepEqual(wallet.kupione["stroj:nowicjusz"], { at: 1_000, cena: 0 });
  assert.equal(wallet.ostatnieDoladowanie.kod, "HU-7F3K-2Q");
  const saved = backend.docs.get(PATHS.walletRequest("HU-7F3K-2Q"));
  assert.equal(saved.status, "zatwierdzone");
  assert.equal(saved.kwotaPrzyznana, 300);
  assert.equal((await cloud.bank.requests())[0].status, "zatwierdzone");
});

test("odrzucenie, korekta i zwrot zachowują saldo = doładowano − wydano", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({ prezent: 1000 });
  await cloud.bank.requestTopUp({ kod: "HU-AAAA-BB", pakiet: "garstka", kwota: 100 });
  await cloud.flush();
  assert.equal((await cloud.bank.reject({ kod: "HU-AAAA-BB", notka: "Koza się nie przestraszyła" })).ok, true);
  assert.equal(backend.docs.get(PATHS.walletRequest("HU-AAAA-BB")).status, "odrzucone");
  assert.deepEqual(await cloud.bank.topUp({ kwota: 100, kod: "HU-AAAA-BB" }), { ok: false, reason: "zalatwione" });

  assert.equal((await cloud.bank.buy({ id: "skorka:zlota", price: 499 })).ok, true);
  assert.equal((await cloud.bank.correct({ kwota: 100, notka: "pomyłka" })).ok, true);
  assert.deepEqual(await cloud.bank.correct({ kwota: 5000 }), { ok: false, reason: "saldo" });
  const refund = await cloud.bank.refund({ id: "skorka:zlota", notka: "kupione przez pomyłkę" });
  assert.equal(refund.ok, true);
  assert.equal(refund.cena, 499);
  const wallet = walletDoc(backend);
  assert.equal(wallet.kupione["skorka:zlota"], undefined);
  assert.equal(wallet.saldo, 900);
  assert.equal(wallet.saldo, wallet.doladowano - wallet.wydano);
  assert.deepEqual(
    historyDocs(backend).map((entry) => entry.rodzaj),
    ["doladowanie", "zakup", "korekta", "zwrot"],
  );
  assert.deepEqual(await cloud.bank.refund({ id: "skorka:zlota" }), { ok: false, reason: "brak" });
});

test("ogłoszenie i promocja admina; zła promocja odrzucona", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({});
  assert.equal(
    (await cloud.bank.announce({ ogloszenie: " Black Friday! ", promocja: { procent: 30, do: 5_000 } })).ok,
    true,
  );
  assert.equal(walletDoc(backend).ogloszenie, "Black Friday!");
  assert.deepEqual(walletDoc(backend).promocja, { procent: 30, do: 5_000 });
  assert.deepEqual(await cloud.bank.announce({ promocja: { procent: 95, do: 5_000 } }), {
    ok: false,
    reason: "promocja",
  });
  assert.equal((await cloud.bank.announce({ ogloszenie: "" })).ok, true);
  assert.equal(walletDoc(backend).promocja, null);
});

// --- gracz ------------------------------------------------------------------------------------------

test("zakup gracza: za mało Wypluffków, sukces, drugi raz — „owned”; bez portfela i bez sieci", async () => {
  let online = true;
  const { cloud, backend } = makeCloud({ online: () => online });
  assert.deepEqual(await cloud.bank.buy({ id: "stroj:pirat", price: 399 }), { ok: false, reason: "brak-portfela" });
  admin(cloud);
  await cloud.bank.create({ prezent: 300 });
  assert.deepEqual(await cloud.bank.buy({ id: "stroj:pirat", price: 399 }), { ok: false, reason: "saldo" });
  assert.deepEqual(await cloud.bank.buy({ id: "zle id", price: 10 }), { ok: false, reason: "unknown" });
  const bought = await cloud.bank.buy({ id: "glos:echo", price: 149 });
  assert.deepEqual(bought, { ok: true, saldo: 151, id: "glos:echo", cena: 149 });
  assert.deepEqual(await cloud.bank.buy({ id: "glos:echo", price: 149 }), { ok: false, reason: "owned" });
  assert.equal(walletDoc(backend).wydano, 149);
  online = false;
  assert.equal(cloud.bank.available(), "offline");
  assert.deepEqual(await cloud.bank.buy({ id: "glos:bas", price: 149 }), { ok: false, reason: "offline" });
});

test("dwa zakupy naraz nie wydadzą tych samych Wypluffków (transakcje po kolei)", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({ prezent: 500 });
  const results = await Promise.all([
    cloud.bank.buy({ id: "stroj:pirat", price: 399 }),
    cloud.bank.buy({ id: "stroj:koza", price: 499 }),
  ]);
  assert.deepEqual(
    results.map((result) => result.ok),
    [true, false],
  );
  assert.equal(results[1].reason, "saldo");
  assert.equal(walletDoc(backend).saldo, 101);
});

test("nasłuch portfela: doładowanie z innego urządzenia (panel) widać od razu", async () => {
  const backend = new MemoryBackend({ now: () => 1_000 });
  const { cloud: player } = makeCloud({ backend });
  const { cloud: panel } = makeCloud({ backend, device: { unlocked: true, deviceId: "d-admin1" } });
  const seen = [];
  player.bank.onWallet((wallet) => seen.push(wallet?.saldo ?? null));
  await player.ready;
  await new Promise((resolve) => setImmediate(resolve));
  admin(panel);
  await panel.bank.create({ prezent: 500 });
  await panel.bank.topUp({ kwota: 550, notka: "Za piękne hu-hu!" });
  assert.deepEqual(seen, [null, 500, 1050]);
  assert.equal(player.bank.wallet().ostatnieDoladowanie.notka, "Za piękne hu-hu!");
});

test("prośba o doładowanie: poprawny kod i kwota; zły kod odrzucony", async () => {
  const { cloud, backend } = makeCloud();
  assert.deepEqual(await cloud.bank.requestTopUp({ kod: "HU-0000-11", pakiet: "garstka", kwota: 100 }), {
    ok: false,
    reason: "unknown",
  });
  const result = await cloud.bank.requestTopUp({ kod: "HU-9AB2-XC", pakiet: "garstka", kwota: 100 });
  assert.equal(result.ok, true);
  await cloud.flush();
  assert.deepEqual(backend.docs.get(PATHS.walletRequest("HU-9AB2-XC")), {
    kod: "HU-9AB2-XC",
    pakiet: "garstka",
    kwota: 100,
    status: "czeka",
    at: 1_000,
  });
});

test("zakup wielokrotny (zapas): paczka za Wypluffki do zapasu, bez „owned”, użycie od razu, zużycie sztuk", async () => {
  let online = true;
  const { cloud, backend } = makeCloud({ online: () => online });
  const pack = { id: "trojki:ruchy-5", price: 99, key: "trojki:ruchy", amount: 5 };
  assert.deepEqual(await cloud.bank.buyStock(pack), { ok: false, reason: "brak-portfela" });
  admin(cloud);
  await cloud.bank.create({ prezent: 300 });
  assert.deepEqual(await cloud.bank.buyStock({ ...pack, amount: 0 }), { ok: false, reason: "unknown" });
  assert.deepEqual(await cloud.bank.buyStock({ ...pack, use: 6 }), { ok: false, reason: "unknown" });
  assert.deepEqual(await cloud.bank.buyStock({ ...pack, key: "zły klucz" }), { ok: false, reason: "unknown" });
  assert.deepEqual(await cloud.bank.buyStock(pack), {
    ok: true,
    saldo: 201,
    id: "trojki:ruchy-5",
    cena: 99,
    key: "trojki:ruchy",
    zapas: 5,
    uzyto: 0,
  });
  // Drugi raz ta sama paczka — nie „owned”, zapas rośnie; nic w dzienniku `kupione`.
  assert.equal((await cloud.bank.buyStock(pack)).zapas, 10);
  assert.deepEqual(walletDoc(backend).kupione, {});
  assert.equal(walletDoc(backend).wydano, 198);
  assert.deepEqual(walletDoc(backend).zapasy, { "trojki:ruchy": 10 });
  // Kup i od razu użyj („Kup 5 ruchów i graj dalej”): zapas bez zmian; potem za mało Wypluffków.
  const used = await cloud.bank.buyStock({ ...pack, use: 5 });
  assert.equal(used.saldo, 3);
  assert.equal(used.zapas, 10);
  assert.equal(used.uzyto, 5);
  assert.deepEqual(await cloud.bank.buyStock(pack), { ok: false, reason: "saldo" });
  // Wyciąg: zakupy z liczbą sztuk.
  const purchases = historyDocs(backend).filter((entry) => entry.rodzaj === "zakup");
  assert.equal(purchases.length, 3);
  assert.ok(purchases.every((entry) => entry.kod === "trojki:ruchy-5" && entry.ilosc === 5 && entry.zmiana === -99));
  // Zużycie z zapasu — transakcją; za mało sztuk — „zapas”; saldo bez zmian.
  const saldo = walletDoc(backend).saldo;
  assert.deepEqual(await cloud.bank.useStock({ key: "trojki:ruchy", amount: 4 }), {
    ok: true,
    key: "trojki:ruchy",
    zapas: 6,
    uzyto: 4,
  });
  assert.deepEqual(await cloud.bank.useStock({ key: "trojki:ruchy", amount: 7 }), { ok: false, reason: "zapas" });
  assert.deepEqual(await cloud.bank.useStock({ key: "trojki:ruchy", amount: 0 }), { ok: false, reason: "unknown" });
  assert.equal(walletDoc(backend).saldo, saldo);
  await cloud.bank.load();
  assert.equal(cloud.bank.stock("trojki:ruchy"), 6);
  assert.equal(stockOf(cloud.bank.wallet(), "trojki:ruchy"), 6);
  // Dwa telefony naraz nie zużyją tych samych sztuk.
  const both = await Promise.all([
    cloud.bank.useStock({ key: "trojki:ruchy", amount: 5 }),
    cloud.bank.useStock({ key: "trojki:ruchy", amount: 5 }),
  ]);
  assert.deepEqual(
    both.map((result) => result.ok),
    [true, false],
  );
  online = false;
  assert.deepEqual(await cloud.bank.buyStock(pack), { ok: false, reason: "offline" });
  assert.deepEqual(await cloud.bank.useStock({ key: "trojki:ruchy", amount: 1 }), { ok: false, reason: "offline" });
});

test("buyItem rzeczy wielokrotnej: cena z katalogu (i promocji), paczka do wspólnego zapasu, bez oferty dnia", async () => {
  assert.deepEqual(
    stockItems("trojki:ruchy").map((entry) => [entry.id, packSize(entry)]),
    [
      ["trojki:ruchy-5", 5],
      ["trojki:ruchy-15", 15],
    ],
  );
  assert.equal(stockLabel("trojki:ruchy"), "Ruchy w trybie bez końca (Sowie Trójki)");
  assert.equal(stockLabel("farma:nasiona-kalafior"), "Nasiona Kalafiora");
  assert.equal(packSize(itemById("farma:nasiona-kalafior")), 10);
  // Oferta dnia tylko z rzeczy „na zawsze” — przez cały rok bez rzeczy wielokrotnych.
  for (let day = 0; day < 365; day += 1) {
    const key = new Date(Date.UTC(2026, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
    assert.equal(isRepeatable(itemById(dailyOfferId(key))), false, key);
  }
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({ prezent: 1000 });
  await cloud.bank.load();
  const first = await buyItem("trojki:ruchy-15", { cloud });
  assert.equal(first.ok, true);
  assert.equal(first.cena, 249);
  assert.equal(first.zapas, 15);
  await cloud.bank.load();
  const second = await buyItem("trojki:ruchy-5", { cloud, use: 5 });
  assert.equal(second.ok, true);
  assert.equal(second.zapas, 15);
  await cloud.bank.load();
  assert.equal((await buyItem("trojki:ruchy-15", { cloud })).zapas, 30);
  assert.equal(ownedIds(walletDoc(backend)).has("trojki:ruchy-15"), false);
  assert.deepEqual(await useStock("trojki:ruchy", 30, { cloud }), {
    ok: true,
    key: "trojki:ruchy",
    zapas: 0,
    uzyto: 30,
  });
  assert.deepEqual(await useStock("trojki:ruchy", 1, {}), { ok: false, reason: "offline" });
  // Kalafior Farmy (też wielokrotny) — dopiero po wdrożeniu Farmy.
  assert.deepEqual(await buyItem("farma:nasiona-kalafior", { cloud }), { ok: false, reason: "niedostepne" });
});

test("W8: rzeczy Farmy za Wypluffki — paczki zgodne z Farmą, w sprzedaży dopiero z grą „farma”, odbiór zapasu", async () => {
  const { PREMIUM_STOCKS, PREMIUM_TOOLS, PREMIUM_SEEDS } = await import("../../SowiaFarma/data/items.js");
  const { claimStock } = await import("../../SowiaFarma/sim/actions.js");
  const { defaultState } = await import("../../SowiaFarma/state.js");
  // Każdy zapas Farmy to rzecz wielokrotna z katalogu, gotowa do kupienia — paczka = tyle, ile daje Farma.
  for (const [key, stock] of Object.entries(PREMIUM_STOCKS)) {
    const entry = itemById(key);
    assert.ok(entry && isRepeatable(entry) && isReady(entry), key);
    assert.equal(entry.requires, "farma", key);
    // Paczki: narzędzie — jego liczba użyć, rzeczy kopalni (K8 i klasy premium) — mikstury ×3, Packa i Kapeć ×10
    // (uderzeń / rzutów), bronie na wyprawy ×5, klasa premium ×1 (wyprawa); nasiona i nawóz — ×10.
    const mineSizes = { mikstura: 3, packa: 10, kapec: 10, klasa: 1 };
    const expected = stock.tool
      ? PREMIUM_TOOLS[stock.tool].uses
      : stock.mine
        ? (mineSizes[stock.mine.split(":")[0]] ?? mineSizes[stock.mine.split(":")[1]] ?? 5)
        : 10;
    assert.equal(packSize(entry), expected, key);
    if (stock.mine) assert.equal(entry.section, "kopalnia", key);
  }
  assert.equal(packSize(itemById("farma:nasiona-kalafior")), PREMIUM_SEEDS["nasiona-kalafior"].count);
  // Rzeczy „tylko wygląd” bez rysunku w grze zostają jednorazowe i „Wkrótce”.
  for (const id of ["farma:strach-pirat", "farma:strach-robot", "farma:kozka-maskotka"]) {
    assert.equal(isRepeatable(itemById(id)), false, id);
    assert.equal(isReady(itemById(id)), false, id);
  }
  // F13: ozdoby Farmy z Butiku — jednorazowe, gotowe, tylko z grą „farma”, każda to ozdoba Farmy (DECOR z `butik`).
  const { DECOR, DECOR_BUTIK } = await import("../../SowiaFarma/data/items.js");
  assert.ok(Object.keys(DECOR_BUTIK).length >= 8);
  for (const [id, key] of Object.entries(DECOR_BUTIK)) {
    const entry = itemById(id);
    assert.ok(entry && isReady(entry) && !isRepeatable(entry), id);
    assert.equal(entry.requires, "farma", id);
    assert.equal(DECOR[key].source, "wypluffki", key);
  }
  // Bez gry „farma” na liście (Farma bez zapisu w bazie — przed F9b) nic z Farmy nie jest w sprzedaży.
  assert.equal(
    forSale([]).some((entry) => entry.requires === "farma"),
    false,
  );
  assert.ok(forSale(["farma"]).some((entry) => entry.id === "farma:nawoz-wypluffkowy"));
  // Odbiór: użycia narzędzia, nasiona i nawóz do plecaka.
  const state = defaultState("w8-test");
  assert.equal(claimStock(state, "farma:konewka-humbak", 100).left, 100);
  assert.equal(state.premium.tools["konewka-humbak"], 100);
  const seeds = claimStock(state, "farma:nasiona-kalafior", 20);
  assert.equal(seeds.where, "plecak");
  assert.equal(state.bag["nasiona:kalafior"], 20);
  claimStock(state, "farma:nawoz-wypluffkowy", 10);
  assert.equal(state.bag["nawoz:wypluffkowy"], 10);
  assert.equal(claimStock(state, "farma:strach-pirat", 1).ok, false);
  assert.equal(claimStock(state, "farma:nasiona-kalafior", 0).ok, false);
  // Kopalnia (K8 i klasy premium, 2026-12-03): mikstury do Skrzyni górniczej, Kapeć i Packa — uderzenia / rzuty,
  // klasa premium — wyprawy (`mine.premium`).
  assert.deepEqual(claimStock(state, "farma:mikstura-serduszek", 3), {
    ok: true,
    key: "farma:mikstura-serduszek",
    count: 3,
    mine: "mikstura:serduszek",
    left: 3,
  });
  assert.equal(state.adventure.mine.stash["mikstura:serduszek"], 3);
  assert.equal(claimStock(state, "farma:kapec", 10).left, 10);
  assert.equal(claimStock(state, "farma:packa", 20).left, 20);
  assert.equal(claimStock(state, "farma:klasa-piratka", 2).left, 2);
  assert.equal(claimStock(state, "farma:miecz-swietlika", 5).left, 5);
  assert.deepEqual(state.adventure.mine.premium, {
    "bron:kapec": 10,
    "bron:packa": 20,
    "klasa:piratka": 2,
    "bron:miecz-swietlika": 5,
  });
  assert.ok(forSale(["farma"]).some((entry) => entry.id === "farma:klasa-astronautka"));
});

// --- katalog (shared/meta/wypluffki.js) ------------------------------------------------------------------

test("katalog: unikalne id, znane rodzaje i rzadkości, ceny całkowite, wyjątki opisane", () => {
  const ids = CATALOG.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const entry of CATALOG) {
    assert.match(entry.id, /^[a-z0-9]+:[a-z0-9-]+$/, entry.id);
    assert.ok(entry.kind in KINDS, entry.id);
    assert.ok(entry.rarity in RARITY, entry.id);
    assert.ok(Number.isInteger(entry.cena) && entry.cena >= 0, entry.id);
    assert.ok(entry.label && entry.text, entry.id);
    if (entry.cena === 0)
      assert.ok(entry.pakiet || entry.vip || entry.event, `${entry.id}: cena 0 tylko dla pakietu, VIP albo eventu`);
    if (entry.kind === "dziupla") assert.ok(entry.slot, `${entry.id}: miejsce w Dziupli`);
    if (entry.kind === "skorka") assert.deepEqual(Object.keys(entry.colors), ["dark", "body", "face", "belly", "beak"]);
    // Wyjątki od „tylko wygląd” (rozdz. 10): miejsca na półce i — od 2026-12-01 — ruchy do trybu bez końca.
    if (entry.wyjatek) assert.ok(["polka", "ruchy"].includes(entry.wyjatek), entry.id);
    if (entry.wyjatek === "ruchy") {
      assert.equal(entry.kind, "trojki", entry.id);
      assert.equal(isRepeatable(entry), true, entry.id);
      assert.equal(stockKey(entry), "trojki:ruchy", entry.id);
    }
    // Rzecz wielokrotna: paczka ≥ 1, zapas o kluczu jak identyfikator rzeczy.
    if (isRepeatable(entry)) {
      assert.ok(packSize(entry) >= 1, entry.id);
      assert.match(stockKey(entry), /^[a-z0-9]+:[a-z0-9-]+$/, entry.id);
    }
  }
  // Tylko wygląd: żadna rzecz nie ma pól, które gry czytają jako działanie (Analiza 7b, rozdz. 10).
  for (const entry of CATALOG) {
    for (const key of ["factor", "mnoznik", "bonusPiorka", "xp", "feathers", "zycia", "czas"]) {
      assert.equal(key in entry, false, `${entry.id}: ${key}`);
    }
  }
});

test("Sowia Farma dopiero po wdrożeniu Farmy; pakiet i VIP nie są w sprzedaży", () => {
  assert.equal(
    forSale().some((entry) => entry.kind === "farma"),
    false,
  );
  assert.ok(forSale(["farma"]).some((entry) => entry.kind === "farma"));
  for (const id of ["stroj:nowicjusz", "dziupla:humbak-vip"]) {
    assert.equal(
      forSale(["farma"]).some((entry) => entry.id === id),
      false,
    );
  }
});

test("pakiety: kwoty 100–6500, jeden Pakiet Startowy z bonusem z katalogu", () => {
  assert.deepEqual(
    PACKAGES.map((pack) => pack.kwota),
    [300, 100, 550, 1200, 2600, 6500],
  );
  const once = PACKAGES.filter((pack) => pack.raz);
  assert.deepEqual(
    once.map((pack) => pack.id),
    ["startowy"],
  );
  for (const id of once[0].bonus) assert.equal(itemById(id)?.pakiet, "startowy");
  for (const pack of PACKAGES) assert.match(pack.cena, /Hu-hu/);
});

test("VIP: Płotka → Śledź → Delfin → Humbak; Pluszowy Humbak VIP od 15 000 wydanych", () => {
  assert.deepEqual(
    VIP_LEVELS.map((level) => level.min),
    [0, 1000, 5000, 15000],
  );
  assert.equal(vipLevel(0).id, "plotka");
  assert.equal(vipLevel(999).brakuje, 1);
  assert.equal(vipLevel(5000).id, "delfin");
  assert.equal(vipLevel(20000).next, null);
  assert.equal(ownedIds({ wydano: 14999, kupione: {} }).has("dziupla:humbak-vip"), false);
  assert.equal(ownedIds({ wydano: 15000, kupione: {} }).has("dziupla:humbak-vip"), true);
});

test("oferta dnia: ta sama dla daty, nigdy posiadana; rabat 20%, lepszy z oferty i promocji, nie oba", () => {
  const offer = dailyOfferId("2026-11-24");
  assert.equal(offer, dailyOfferId("2026-11-24"));
  assert.notEqual(dailyOfferId("2026-11-24", new Set([offer])), offer);
  assert.equal(dailyOfferId("2026-11-24", new Set(forSale().map((entry) => entry.id))), null);
  const entry = itemById(offer);
  const daily = priceFor(entry, { dayKey: "2026-11-24" });
  assert.equal(daily.rabat.procent, DAILY_DISCOUNT);
  assert.equal(daily.cena, Math.floor((entry.cena * 80) / 100));
  const wallet = { kupione: {}, wydano: 0, promocja: { procent: 50, do: 2_000 } };
  assert.equal(priceFor(entry, { dayKey: "2026-11-24", wallet, nowMs: 1_000 }).rabat.zrodlo, "promocja");
  assert.equal(priceFor(entry, { dayKey: "2026-11-24", wallet, nowMs: 3_000 }).rabat.zrodlo, "oferta");
  assert.deepEqual(priceFor(itemById("glos:echo"), {}), { cena: 149, bazowa: 149, rabat: null });
});

test("kod prośby: HU-XXXX-XX z alfabetu bez 0/O i 1/I (ten sam wzór co w regułach i SowieCloud)", () => {
  assert.equal(CODE_ALPHABET.length, 32);
  assert.doesNotMatch(CODE_ALPHABET, /[01IO]/);
  for (let index = 0; index < 50; index += 1) {
    const code = generateCode();
    assert.match(code, CODE_PATTERN);
    assert.match(code, WALLET_CODE);
  }
  assert.equal(
    generateCode(() => 0),
    "HU-AAAA-AA",
  );
  assert.equal(
    generateCode(() => 0.999),
    "HU-9999-99",
  );
});

test("jajko-niespodzianka: tylko rzeczy Sówki bez Mitycznego Puchu, bez powtórek, szanse sumują się do 1", () => {
  assert.equal(
    Object.values(EGG.szanse).reduce((sum, value) => sum + value, 0),
    1,
  );
  const pool = eggPool();
  // Od W4 tylko rzeczy z gotowym wyglądem (`canBuy`) — dziś 8 skórek; kostiumy, ślady, głosy i tańce dojdą w W5–W7.
  assert.ok(pool.length >= 8);
  assert.ok(
    pool.every(
      (entry) => EGG.kinds.includes(entry.kind) && entry.rarity !== "mityczny" && entry.cena > 0 && isReady(entry),
    ),
  );
  const owned = new Set();
  for (let index = 0; index < pool.length; index += 1) {
    const prize = drawEgg(owned, () => (index * 0.137) % 1);
    assert.ok(prize && !owned.has(prize.id));
    owned.add(prize.id);
  }
  assert.equal(drawEgg(owned), null);
  // Tylko legendarne zostały → losuje legendarną, mimo szansy 5%.
  const onlyLegendary = new Set(pool.filter((entry) => entry.rarity !== "legendarny").map((entry) => entry.id));
  assert.equal(drawEgg(onlyLegendary, () => 0).rarity, "legendarny");
});

test("buyItem / buyEgg / requestTopUp z chmurą: cena z oferty, kolejka najwyżej 3, Pakiet Startowy raz", async () => {
  const { cloud, backend } = makeCloud();
  admin(cloud);
  await cloud.bank.create({ prezent: 3000 });
  await cloud.bank.load();
  assert.deepEqual(await buyItem("farma:konewka-humbak", { cloud }), { ok: false, reason: "niedostepne" });
  assert.deepEqual(await buyItem("brak:rzeczy", { cloud }), { ok: false, reason: "unknown" });
  const offer = dailyOfferId("2026-11-24");
  const bought = await buyItem(offer, { cloud, dayKey: "2026-11-24" });
  assert.equal(bought.ok, true);
  assert.equal(bought.cena, priceFor(itemById(offer), { dayKey: "2026-11-24" }).cena);
  await cloud.bank.load();
  assert.deepEqual(await buyItem(offer, { cloud }), { ok: false, reason: "owned" });

  const egg = await buyEgg({ cloud, random: () => 0 });
  assert.equal(egg.ok, true);
  assert.equal(walletDoc(backend).kupione[egg.item.id].cena, EGG.cena);

  const first = await requestTopUp("startowy", { cloud, random: () => 0.5 });
  assert.equal(first.ok, true);
  assert.match(first.kod, CODE_PATTERN);
  await cloud.flush();
  assert.deepEqual(await requestTopUp("startowy", { cloud }), { ok: false, reason: "raz" });
  let calls = 0;
  const codes = () => ((calls += 1) * 0.0731) % 1;
  for (let step = 1; step < MAX_PENDING; step += 1) {
    assert.equal((await requestTopUp("garstka", { cloud, random: codes })).ok, true);
    await cloud.flush();
  }
  assert.deepEqual(await requestTopUp("garstka", { cloud }), { ok: false, reason: "kolejka" });
});

test("warianty obrazka hu-hu według kwoty: cichy do 499, głośny 500–4999, z humbakiem od 5000", async () => {
  const { TOPUP_SCENES, sceneFor, KOZI_ADMIN } = await import("../../shared/meta/wypluffki.js");
  assert.deepEqual(
    TOPUP_SCENES.map((scene) => [scene.id, scene.od]),
    [
      ["cichy", 1],
      ["glosny", 500],
      ["humbak", 5000],
    ],
  );
  assert.equal(sceneFor(100).sowka, "Hu Hu");
  assert.equal(sceneFor(499).id, "cichy");
  assert.equal(sceneFor(500).sowka, "HU HU!");
  assert.equal(sceneFor(4999).id, "glosny");
  assert.equal(sceneFor(5000).id, "humbak");
  assert.equal(sceneFor(0).id, "cichy");
  assert.deepEqual(
    PACKAGES.map((pack) => sceneFor(pack.kwota).id),
    ["cichy", "cichy", "glosny", "glosny", "glosny", "humbak"],
  );
  assert.equal(KOZI_ADMIN.komu, "Koziemu Adminowi");
});

test("W4: kupić można tylko rzeczy z gotowym wyglądem — skórki, 4. i 5. miejsce na półce, złote doniczki", async () => {
  for (const id of READY_IDS) assert.ok(itemById(id), id);
  const buyable = forSale().filter((entry) => canBuy(entry));
  assert.ok(buyable.every((entry) => entry.kind === "skorka" || READY_IDS.includes(entry.id)));
  assert.equal(buyable.filter((entry) => entry.kind === "skorka").length, 9);
  assert.equal(isReady(itemById("stroj:pirat")), false);
  assert.equal(canBuy(itemById("skorka:zlota")), true);
  // Oferta dnia tylko z rzeczy do kupienia — przez cały rok.
  for (let day = 0; day < 365; day += 1) {
    const key = new Date(Date.UTC(2026, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
    assert.ok(isReady(itemById(dailyOfferId(key))), key);
  }
  const { cloud } = makeCloud();
  admin(cloud);
  await cloud.bank.create({ prezent: 3000 });
  await cloud.bank.load();
  assert.deepEqual(await buyItem("stroj:pirat", { cloud }), { ok: false, reason: "wkrotce" });
  assert.equal((await buyItem("skorka:lodowa", { cloud })).ok, true);
});

test("nagroda z Sowiego Eventu: nigdy w sprzedaży, własność z profilu (a nie z portfela)", () => {
  const noir = itemById("skorka:noir");
  assert.equal(noir.event, "noir");
  assert.equal(isForSale(noir, ["farma"]), false);
  assert.equal(forSale(["farma"]).includes(noir), false);
  const profile = {
    eventy: { nagrody: { "skorka:noir": 5, "skorka:zlota": 5, "skorka:nieznana": 5, "skorka:lodowa": 0 } },
  };
  // Tylko rzeczy z polem `event`: wpis w nagrodach nie daje skórki ze sklepu ani nieznanej.
  assert.deepEqual(eventRewards(profile), ["skorka:noir"]);
  assert.deepEqual([...ownedIds({ kupione: { "skorka:lodowa": { at: 1 } }, wydano: 0 }, profile)].sort(), [
    "skorka:lodowa",
    "skorka:noir",
  ]);
  assert.equal(ownedIds(null, profile).has("skorka:noir"), true);
  for (const bad of [null, {}, { eventy: 5 }, { eventy: { nagrody: "x" } }]) assert.deepEqual(eventRewards(bad), []);
});

test("skórki: paleta jak OWL_PALETTE; Mityczny Puch codziennie inny kolor (kolejne dni nigdy takie same)", () => {
  const keys = ["dark", "body", "face", "belly", "beak"];
  for (const entry of CATALOG.filter((item) => item.kind === "skorka")) {
    assert.deepEqual(Object.keys(skinColors(entry, "2026-11-29")).sort(), [...keys].sort(), entry.id);
  }
  for (const palette of MYTHIC_PALETTES) assert.deepEqual(Object.keys(palette).sort(), [...keys].sort());
  const mythic = itemById("skorka:mityczny-puch");
  assert.equal(skinColors(itemById("skorka:zlota"), "2026-11-29"), itemById("skorka:zlota").colors);
  assert.notDeepEqual(skinColors(mythic, "2026-11-29"), skinColors(mythic, "2026-11-30"));
  assert.deepEqual(skinColors(mythic, "2026-11-29"), skinColors(mythic, "2026-12-06"), "co 7 dni ta sama paleta");
  assert.equal(skinColors(itemById("stroj:pirat")), null);
});
