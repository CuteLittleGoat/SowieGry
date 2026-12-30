// Sowia Dziupla — katalog miejsc i ozdób, stan w profilu, odblokowania, półka z roślinkami z gier (Analiza 7, D1).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { DECOR, FREE_DECOR, PREMIUM_DECOR, SHELF, SLOTS, decorById, decorForSlot } from "../../shared/dziupla/items.js";
import {
  defaultDziupla,
  isUnlocked,
  markSeen,
  normalizeDziupla,
  placeDecor,
  resolvePlaced,
  shelfPlants,
  shelfSlots,
  unlockContext,
} from "../../shared/dziupla/state.js";
import { CATALOG } from "../../shared/meta/wypluffki.js";
import { EVENTY } from "../../SowieEventy/rejestr.js";

const require = createRequire(import.meta.url);
const { defaultProfile } = require("../../shared/sowie-cloud.js");

// Profil z liczbami Akademii `metrics`.
const profileWith = (metrics = {}, extra = {}) => ({ academy: { xp: 0, metrics, achievements: {} }, ...extra });

test("katalog: unikalne id, każda ozdoba w znanym miejscu, każde miejsce ma ozdobę domyślną z katalogu", () => {
  const ids = DECOR.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  const slots = new Set(SLOTS.map((slot) => slot.id));
  for (const entry of DECOR) {
    assert.ok(slots.has(entry.slot), entry.id);
    assert.ok(entry.label && entry.text !== "", entry.id);
    assert.ok(
      entry.start || entry.goals || entry.feathers || entry.premium || entry.nagroda,
      `${entry.id}: skąd ją wziąć`,
    );
    if (entry.feathers) assert.ok(Number.isInteger(entry.feathers) && entry.feathers > 0, entry.id);
  }
  for (const slot of SLOTS) {
    if (slot.photo || slot.default === null) continue;
    assert.equal(decorById(slot.default)?.slot, slot.id, slot.id);
    assert.equal(decorById(slot.default)?.start, true, `${slot.id}: domyślna od początku`);
  }
  assert.equal(decorForSlot("wyglad").length, 12);
});

test("warunki ozdób odwołują się do istniejących liczników Sowiej Akademii", async () => {
  const academy = await readFile("shared/meta/academy.js", "utf8");
  const known = new Set(["level", "feathers", "achievements"]);
  for (const [, metric] of academy.matchAll(/push\(game, "([a-zA-Z0-9]+)"/g)) known.add(metric);
  for (const entry of [...FREE_DECOR, ...SHELF.extra]) {
    for (const [source, target] of entry.goals || []) {
      assert.ok(known.has(source), `${entry.id || entry.slot}: ${source}`);
      assert.ok(target > 0);
    }
  }
});

test("ozdoby premium to ozdoby Dziupli z katalogu Wypluffków (bez miejsc półki)", () => {
  const fromCatalog = CATALOG.filter((entry) => entry.kind === "dziupla" && entry.slot !== "polka").map((e) => e.id);
  assert.deepEqual(
    PREMIUM_DECOR.map((entry) => entry.id),
    fromCatalog,
  );
  for (const entry of PREMIUM_DECOR) assert.equal(entry.premium, entry.id);
});

test("normalizeDziupla: brak pola, uszkodzone, nieznana ozdoba i nieznane pola zostają", () => {
  assert.deepEqual(normalizeDziupla(null), defaultDziupla());
  assert.deepEqual(normalizeDziupla("zepsute"), defaultDziupla());
  const state = normalizeDziupla({
    placed: { okno: "okno:z-nowszej-wersji", zabawka: null, sufit: 5 },
    seen: { x: "7" },
    extra: 1,
  });
  assert.equal(state.placed.okno, "okno:z-nowszej-wersji");
  assert.equal(state.placed.zabawka, null);
  assert.equal(state.placed.sufit, "sufit:zarowka");
  assert.deepEqual(state.seen, { x: 7 });
  assert.equal(state.extra, 1);
  assert.equal(defaultDziupla().placed["polka-1"], "ogrody:monstera");
});

test("odblokowanie: od początku, za granie (liczniki Akademii), za piórka (dziennik zakupów), za Wypluffki", () => {
  const fresh = unlockContext({ profile: profileWith() });
  assert.equal(isUnlocked(decorById("okno:laka"), fresh), true);
  assert.equal(isUnlocked(decorById("okno:ocean"), fresh), false);
  assert.equal(isUnlocked(decorById("pinezki:serduszka"), fresh), false);
  assert.equal(isUnlocked(decorById("dziupla:tron"), fresh), false);
  const played = unlockContext({
    profile: profileWith({ whaleRides: 3 }, { shop: { purchases: { "decor:pinezki:serduszka": 1 } } }),
    wallet: { kupione: { "dziupla:tron": { cena: 999 } }, wydano: 999 },
  });
  assert.equal(isUnlocked(decorById("okno:ocean"), played), true);
  assert.equal(isUnlocked(decorById("pinezki:serduszka"), played), true);
  assert.equal(isUnlocked(decorById("dziupla:tron"), played), true);
  // Storczykowa: za granie albo za 100 piórek.
  const storczykowa = decorById("wyglad:storczykowa");
  assert.equal(isUnlocked(storczykowa, unlockContext({ profile: profileWith({ ogrodyChapters: 21 }) })), true);
  assert.equal(
    isUnlocked(storczykowa, unlockContext({ profile: { shop: { purchases: { "decor:wyglad:storczykowa": 1 } } } })),
    true,
  );
  // Nagroda VIP „Humbak” bez zakupu.
  assert.equal(
    isUnlocked(decorById("dziupla:humbak-vip"), unlockContext({ wallet: { kupione: {}, wydano: 15000 } })),
    true,
  );
});

test("półka: 3 miejsca, 4. za 5. poziom albo Wypluffki, 5. za 14 rozdziałów Ogrodów albo Wypluffki", () => {
  assert.equal(shelfSlots(unlockContext({ profile: profileWith() })), 3);
  // 5. poziom Akademii = 100 + 135 + 170 + 205 = 610 XP.
  assert.equal(shelfSlots(unlockContext({ profile: { academy: { xp: 610 } } })), 4);
  assert.equal(shelfSlots(unlockContext({ profile: { academy: { xp: 610, metrics: { ogrodyChapters: 14 } } } })), 5);
  assert.equal(shelfSlots(unlockContext({ wallet: { kupione: { "dziupla:polka-4": {}, "dziupla:polka-5": {} } } })), 5);
});

test("roślinki z gier: Ogrody z rozdziałów, Łącz i Hoduj z połączeń i najlepszego poziomu, Trójki z postępu", () => {
  const available = (context) =>
    shelfPlants(context)
      .filter((plant) => plant.available)
      .map((plant) => plant.id);
  const fresh = available(unlockContext({ profile: profileWith() }));
  assert.deepEqual(fresh, ["ogrody:monstera", "ogrody:pilea", "lacz:monstera:4"]);
  const advanced = available(
    unlockContext({
      profile: profileWith(
        { ogrodyChapters: 21, szklarniaBest: 6, trojkiLevels: 15 },
        { records: { szklarnia: { merges: 100 } } },
      ),
    }),
  );
  assert.ok(advanced.includes("ogrody:sowiStorczyk"));
  assert.ok(advanced.includes("ogrody:drzewoZycia"));
  assert.ok(advanced.includes("lacz:storczyk:6"));
  assert.ok(!advanced.includes("lacz:storczyk:7"));
  assert.ok(!advanced.includes("lacz:slonecznik:4"));
  assert.ok(advanced.includes("trojki:storczyk"));
  const all = shelfPlants(unlockContext({ profile: profileWith() }));
  assert.equal(all.length, 65 + 9 * 4 + 2 + 5);
  // Sowia Farma (F9): roślinki z postępu Farmy.
  const farm = available(
    unlockContext({ profile: profileWith({ farmaHarvest: 50, farmaSpecies: 10, farmaRank: 2 }) }),
  ).filter((id) => id.startsWith("farma:"));
  assert.deepEqual(farm, ["farma:rzodkiewka", "farma:truskawka", "farma:slonecznik"]);
  assert.ok(all.every((plant) => plant.label && plant.text));
});

test("w pokoju: zablokowana, obca albo nieznana ozdoba → domyślna (zapis bez zmian); „pusto” tylko gdzie wolno", () => {
  const context = unlockContext({ profile: profileWith({ whaleRides: 3 }) });
  const dziupla = {
    placed: {
      okno: "okno:ocean",
      sufit: "sufit:ksiezyc",
      dywan: "okno:chmury",
      zabawka: "zabawka:z-nowszej-wersji",
      roslina: null,
      wyglad: null,
      obrazek: "owl-40",
      "polka-2": "ogrody:pilea",
      "polka-3": "ogrody:drzewoZycia",
      "polka-4": "ogrody:monstera",
    },
  };
  const placed = resolvePlaced(dziupla, context);
  assert.equal(placed.okno, "okno:ocean");
  assert.equal(placed.sufit, "sufit:zarowka");
  assert.equal(placed.dywan, "dywan:rozowy");
  assert.equal(placed.zabawka, null);
  assert.equal(placed.roslina, null);
  assert.equal(placed.wyglad, "wyglad:jasne-drewno");
  assert.equal(placed.obrazek, "owl-01");
  assert.equal(placed["polka-2"], "ogrody:pilea");
  assert.equal(placed["polka-3"], null);
  assert.equal(placed["polka-4"], null, "4. miejsce jeszcze zamknięte");
  assert.equal(dziupla.placed.zabawka, "zabawka:z-nowszej-wersji");
});

test("placeDecor i markSeen: zmiana jednego miejsca, „pusto”, nieznane miejsce odrzucone", () => {
  const profile = {};
  assert.equal(placeDecor(profile, "okno", "okno:ocean"), true);
  assert.equal(placeDecor(profile, "okno", "okno:ocean"), false);
  assert.equal(placeDecor(profile, "polka-2", "ogrody:pilea"), true);
  assert.equal(placeDecor(profile, "zabawka", null), true);
  assert.equal(placeDecor(profile, "piwnica", "x"), false);
  assert.equal(profile.dziupla.placed.okno, "okno:ocean");
  assert.equal(profile.dziupla.placed["polka-2"], "ogrody:pilea");
  assert.equal(profile.dziupla.placed.zabawka, null);
  assert.equal(markSeen(profile, "okno:ocean", 5), true);
  assert.equal(markSeen(profile, "okno:ocean", 9), false);
  assert.deepEqual(profile.dziupla.seen, { "okno:ocean": 5 });
});

test("profil z polem dziupla ma ≤ 30 pól najwyższego poziomu (reguła Firestore)", () => {
  const platform = { DEFAULT_SETTINGS: {}, DEFAULT_MISSIONS: {}, DEFAULT_STATS: {} };
  const profile = {
    ...defaultProfile(platform),
    shop: {},
    dziupla: defaultDziupla(),
    createdAt: 1,
    updatedAt: 1,
    lastSeenAt: 1,
  };
  assert.ok(Object.keys(profile).length <= 30, String(Object.keys(profile).length));
});

test("„Doładuj Wypluffki” (W3): metody płatności, regulamin z Kozim Adminem, obrazek według kwoty", async () => {
  const { METHODS, REGULAMIN, PROCESSING, TOPUP_REASONS, sceneSvg, sceneFiles, proofSvg } =
    await import("../../shared/dziupla/doladuj.js");
  const { sceneFor, packageById } = await import("../../shared/meta/wypluffki.js");
  assert.deepEqual(
    METHODS.filter((method) => method.enabled).map((method) => method.id),
    ["huhu"],
  );
  for (const id of ["karta", "blik"]) {
    assert.equal(METHODS.find((method) => method.id === id).note, "Banki nie akceptują wypluffków");
  }
  assert.match(REGULAMIN[2], /Kozi Admin ma zawsze rację/);
  assert.equal(PROCESSING.length, 3);
  assert.match(TOPUP_REASONS.kolejka, /Koza musi odpocząć/);
  const url = (file) => `test:${file}`;
  const quiet = sceneSvg(sceneFor(100), url);
  assert.match(quiet, /data-scene="cichy"/);
  assert.match(quiet, />Hu Hu</);
  assert.match(quiet, /rotate\(0 34 68\)/, "wariant cichy: skrzydła w dół");
  const loud = sceneSvg(sceneFor(550), url, { cosmetic: "crown" });
  assert.match(loud, />HU HU!</);
  assert.match(loud, /rotate\(80 34 68\)/, "wariant głośny: skrzydła poziomo");
  assert.match(loud, /test:garderoba\/korona\.svg/);
  assert.match(sceneSvg(sceneFor(6500), url), /test:humbak\/humbak\.svg/);
  assert.ok(sceneFiles("backpack").includes("garderoba/plecak.svg"));
  const proof = proofSvg({ svg: loud, pack: packageById("kieszen"), result: { kwota: 550, kod: "HU-7F3K-2Q", at: 0 } });
  assert.match(proof, /HU-7F3K-2Q/);
  assert.match(proof, /czeka na Koziego Admina/);
  assert.doesNotMatch(proof, /adminowi|admina[^A-Z]/);
});

test("Sowi Butik (W4): kafelki w dwóch walutach, działy, „Wkrótce”, posiadane i założone", async () => {
  const { shopTiles, SECTIONS, tileButton } = await import("../../shared/dziupla/butik.js");
  const cosmetics = {
    none: { label: "Bez dodatku" },
    bow: { label: "Kokardka" },
    crown: { label: "Korona" },
  };
  const wallet = { saldo: 400, wydano: 0, kupione: { "skorka:lodowa": { at: 1, cena: 499 } } };
  const profile = {
    cosmetics: { unlocked: ["none", "bow"], selected: "bow" },
    shop: { wyglad: { skorka: "skorka:lodowa" } },
    dziupla: { placed: { doniczki: "doniczki:gliniane" } },
  };
  const tiles = shopTiles({ profile, academy: { feathers: 50, level: 1 }, wallet, cosmetics, dayKey: "2026-11-29" });
  const sections = new Set(SECTIONS.map((section) => section.id));
  for (const tile of tiles) {
    assert.ok(sections.has(tile.section), tile.id);
    assert.ok(["piorka", "wypluffki"].includes(tile.currency), tile.id);
  }
  const byId = new Map(tiles.map((tile) => [tile.id, tile]));
  // Każda rzecz ma dokładnie jedną walutę: gatunki, stroje i kózki za piórka, katalog Wypluffków za Wypluffki.
  assert.equal(byId.get("species:puszczyk").currency, "piorka");
  assert.equal(byId.get("outfit:crown").currency, "piorka");
  assert.equal(byId.get("goat:1").currency, "piorka");
  assert.equal(byId.get("skorka:zlota").currency, "wypluffki");
  // Bez Sowiej Farmy, bez rzeczy tylko z pakietu i tylko dla VIP.
  for (const id of ["farma:konewka-humbak", "stroj:nowicjusz", "dziupla:humbak-vip"]) assert.equal(byId.has(id), false);
  assert.equal(byId.get("skorka:lodowa").owned, true);
  assert.equal(byId.get("skorka:lodowa").selected, true);
  assert.match(tileButton(byId.get("skorka:lodowa")), /Założone/);
  assert.match(tileButton(byId.get("outfit:bow")), /Założone/);
  assert.equal(byId.get("stroj:pirat").ready, false);
  assert.match(tileButton(byId.get("stroj:pirat")), /disabled>Wkrótce/);
  // Za mało piórek — przycisk wyłączony z „Brakuje”; za mało Wypluffków — „Kup” (otwiera „Brakuje Ci…”).
  assert.match(tileButton(byId.get("outfit:crown")), /disabled.*Brakuje 30/s);
  assert.equal(byId.get("skorka:zlota").missing, 1099);
  assert.match(tileButton(byId.get("skorka:zlota")), /data-buy="skorka:zlota"/);
  assert.doesNotMatch(tileButton(byId.get("skorka:zlota")), /disabled/);
  assert.match(tileButton(byId.get("skorka:zlota"), { bankOnline: false }), /disabled/, "Sowi Bank offline");
  assert.equal(byId.get("dziupla:doniczki-zlote").slot, "doniczki");
  assert.equal(byId.get("dziupla:polka-4").wearable, false);
  // Oferta dnia −20% tylko na jedną rzecz.
  assert.equal(tiles.filter((tile) => tile.rabat?.zrodlo === "oferta").length, 1);
});

test("Sowi Butik (W4): paragon, odliczanie oferty, wyciąg z konta, kantor", async () => {
  const { HISTORY_KINDS, KANTOR, historyHtml, offerCountdown, receiptHtml } =
    await import("../../shared/dziupla/butik.js");
  const receipt = receiptHtml({
    numer: 42,
    tile: { label: "Złota", price: 1199, base: 1499, rabat: { procent: 20, zrodlo: "oferta" } },
    saldo: 301,
  });
  assert.match(receipt, /Paragon nr 0042/);
  assert.match(receipt, /VAT \(Wypluffkowa Akcyza Tymczasowa\)/);
  assert.match(receipt, /Oferta dnia −20%/);
  assert.match(receipt, /Dziękujemy! Hu-hu!/);
  assert.equal(offerCountdown(Date.UTC(2026, 10, 29, 18, 47, 15)), "05:12:45");
  assert.equal(offerCountdown(Date.UTC(2026, 10, 29, 0, 0, 0)), "00:00:00");
  const history = historyHtml([
    { rodzaj: "doladowanie", zmiana: 550, notka: "Najgłośniejsze hu-hu!", at: 1 },
    { rodzaj: "zakup", zmiana: -499, kod: "skorka:lodowa", at: 2 },
  ]);
  assert.match(history, /Doładowanie<\/strong> · Najgłośniejsze hu-hu!/);
  assert.match(history, /Zakup<\/strong> · Lodowa/);
  assert.match(history, /−499/);
  assert.match(historyHtml([]), /nic się nie działo/);
  assert.deepEqual(Object.keys(HISTORY_KINDS), ["doladowanie", "korekta", "zwrot", "zakup"]);
  assert.match(KANTOR, /nieczynne.*Sowa ma zasady/);
});

test("Sowi Butik (2026-12-01): ruchy do trybu bez końca — zakup wielokrotny, zapas na kafelku, paragon i wyciąg", async () => {
  const { shopTiles, tileButton, tileHtml, receiptHtml, historyHtml } = await import("../../shared/dziupla/butik.js");
  const wallet = { saldo: 300, wydano: 0, kupione: {}, zapasy: { "trojki:ruchy": 20 } };
  const tiles = shopTiles({
    profile: {},
    academy: { feathers: 0, level: 1 },
    wallet,
    cosmetics: {},
    dayKey: "2026-12-01",
  });
  const small = tiles.find((tile) => tile.id === "trojki:ruchy-5");
  const big = tiles.find((tile) => tile.id === "trojki:ruchy-15");
  for (const tile of [small, big]) {
    assert.equal(tile.section, "trojki");
    assert.equal(tile.currency, "wypluffki");
    assert.equal(tile.repeatable, true);
    assert.equal(tile.owned, false);
    assert.equal(tile.ready, true);
    assert.equal(tile.stock, 20);
    assert.equal(tile.stockKey, "trojki:ruchy");
    assert.match(tileButton(tile), new RegExp(`data-buy="${tile.id}"`));
    assert.match(tileHtml(tile), /W zapasie: 20/);
  }
  assert.equal(small.pack, 5);
  assert.equal(big.pack, 15);
  // Nawet gdy portfel „ma” paczkę w dzienniku (np. ręczny wpis), kafelek nie staje się „Masz ✓”.
  const odd = shopTiles({
    wallet: { ...wallet, kupione: { "trojki:ruchy-5": { at: 1, cena: 99 } } },
    dayKey: "2026-12-01",
  }).find((tile) => tile.id === "trojki:ruchy-5");
  assert.equal(odd.owned, false);
  const receipt = receiptHtml({ numer: 3, tile: { ...small, price: 99 }, saldo: 201, zapas: 25 });
  assert.match(receipt, /Ruchy w trybie bez końca \(Sowie Trójki\) — w zapasie/);
  assert.match(receipt, /data-receipt-stock>25</);
  assert.doesNotMatch(receipt, /To tylko wygląd/);
  assert.match(
    historyHtml([{ rodzaj: "zakup", zmiana: -99, kod: "trojki:ruchy-5", ilosc: 5, at: 1 }]),
    /Garść ruchów \(\+5\)/,
  );
});

test("Sowi Bank w Dziupli (W4): „wpłynęło…” raz na doładowanie, ulotka oferty dnia", async () => {
  const { flyerFor, markNoticeSeen, noticeTitle, topUpNotice } = await import("../../shared/dziupla/bank.js");
  const wallet = { ostatnieDoladowanie: { kwota: 550, notka: "Brawo!", kod: "HU-AAAA-AA", at: 2_000 } };
  assert.equal(topUpNotice(null, {}), null);
  assert.equal(topUpNotice({ ostatnieDoladowanie: { kwota: 550, at: 0 } }, {}), null, "czas jeszcze w drodze");
  assert.equal(topUpNotice(wallet, {}).kwota, 550);
  assert.equal(noticeTitle(topUpNotice(wallet, {})), "Sowi Bank: wpłynęło 550 Wypluffków!");
  const profile = { shop: { wyglad: { skorka: "skorka:zlota" } } };
  const cloud = { updateProfile: (mutator) => mutator(profile) };
  markNoticeSeen(cloud, 2_000);
  assert.equal(profile.shop.bank.widziane, 2_000);
  assert.deepEqual(profile.shop.wyglad, { skorka: "skorka:zlota" }, "reszta profil.shop bez zmian");
  assert.equal(topUpNotice(wallet, profile), null);
  markNoticeSeen(cloud, 1_000);
  assert.equal(profile.shop.bank.widziane, 2_000, "nigdy wstecz");
  assert.deepEqual(flyerFor("skorka:zlota"), { id: "skorka:zlota", label: "Złota", text: "OFERTA DNIA −20%" });
  assert.equal(flyerFor(null), null);
});

test("Dekorator (D4): ozdoby z rysunkiem, stany kafelków, zakup ozdoby za piórka", async () => {
  const { DRAWN_DECOR } = await import("../../shared/dziupla/art.js");
  const { buyDecor } = await import("../../shared/dziupla/state.js");
  const { decorOptions, placedLabel } = await import("../../shared/dziupla/dekorator.js");
  for (const id of DRAWN_DECOR) assert.ok(decorById(id), id);
  for (const slot of SLOTS.filter((entry) => entry.default && !entry.photo)) {
    assert.ok(DRAWN_DECOR.includes(slot.default), `${slot.id}: ozdoba domyślna ma rysunek`);
  }
  const context = unlockContext({ profile: profileWith({ goatsCaught: 4 }) });
  const placed = resolvePlaced(null, context);
  const rugs = new Map(decorOptions("dywan", context, placed).map((option) => [option.id, option]));
  assert.equal(rugs.get("dywan:rozowy").state, "wybrane");
  assert.equal(rugs.get("dywan:kozki").state, "wkrotce", "bez rysunku — Wkrótce (D5)");
  const pots = new Map(decorOptions("doniczki", context, placed).map((option) => [option.id, option]));
  assert.equal(pots.get("dziupla:doniczki-zlote").state, "premium");
  assert.equal(pots.get("dziupla:doniczki-zlote").price, 499);
  const premium = unlockContext({ profile: {}, wallet: { kupione: { "dziupla:doniczki-zlote": { at: 1 } } } });
  assert.equal(
    decorOptions("doniczki", premium, resolvePlaced(null, premium)).find((option) => option.premium).state,
    "masz",
  );
  assert.equal(placedLabel("dywan", null), "Pusto");
  assert.equal(placedLabel("dywan", "dywan:rozowy"), "Różowy");
  assert.equal(
    placedLabel("obrazek", "owl-01", [{ id: "owl-01", title: "Puchata obserwatorka" }]),
    "Puchata obserwatorka",
  );

  // Zakup za piórka: dziennik decor:<id>, ozdoba od razu na swoim miejscu, reszta profil.shop bez zmian.
  const profile = { shop: { wyglad: { skorka: "skorka:zlota" } }, academy: {} };
  const cloud = { profile: () => profile, isReady: () => true, updateProfile: (mutator) => mutator(profile) };
  let feathers = 50;
  const academy = { spend: (cost) => (feathers >= cost ? ((feathers -= cost), true) : false) };
  assert.deepEqual(buyDecor("dywan:rozowy", { cloud, academy }), { ok: false, reason: "unknown" });
  assert.deepEqual(buyDecor("dziupla:doniczki-zlote", { cloud, academy }), { ok: false, reason: "unknown" });
  assert.deepEqual(buyDecor("pinezki:serduszka", { cloud, academy, now: () => 7 }), { ok: true });
  assert.equal(feathers, 30);
  assert.equal(profile.shop.purchases["decor:pinezki:serduszka"], 7);
  assert.deepEqual(profile.shop.wyglad, { skorka: "skorka:zlota" });
  assert.equal(profile.dziupla.placed.pinezki, "pinezki:serduszka");
  assert.deepEqual(buyDecor("pinezki:serduszka", { cloud, academy }), { ok: false, reason: "owned" });
  assert.deepEqual(buyDecor("ramka:kwiatowa", { cloud, academy }), { ok: false, reason: "feathers" });
  assert.equal(feathers, 30, "za mało piórek — nic nie zabiera");
});

test("Sowi Butik: wszystkie ikonki rysowane (SVG w stylu Sowiego Świata), bez emoji — uwaga z 2026-12-06", async () => {
  const { readFileSync } = await import("node:fs");
  const { shopTiles, tileArt, tileButton, SHOP_FILTERS } = await import("../../shared/dziupla/butik.js");
  const icons = await import("../../shared/dziupla/butik-icons.js");
  const { CATALOG } = await import("../../shared/meta/wypluffki.js");
  // Emoji (piktogramy) — w ikonkach i kafelkach Butiku nie może być żadnego.
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2B00}-\u{2BFF}]/u;
  // Stroje za piórka z SowiePlatform.COSMETICS (shared/sowie-platform.js).
  const platformSource = readFileSync(new URL("../../shared/sowie-platform.js", import.meta.url), "utf8");
  const outfitKeys = [...platformSource.matchAll(/^ {4}(\w+): \{ label: "/gm)].map((match) => match[1]);
  assert.ok(outfitKeys.length >= 13, "stroje z COSMETICS");
  const cosmetics = Object.fromEntries(outfitKeys.map((key) => [key, { label: key }]));
  // Każda rzecz z katalogu Wypluffków (poza skórkami — te mają głowę sowy w kolorach) i każdy strój ma własny rysunek.
  for (const entry of CATALOG) if (entry.kind !== "skorka") assert.ok(icons.hasShopIcon(entry.id), entry.id);
  for (const key of outfitKeys) assert.ok(icons.hasShopIcon(`outfit:${key}`), key);
  assert.ok(icons.hasShopIcon("kozki"));
  // Wszystkie kafelki (z Farmą i Trójkami, z portfelem): ikonka to SVG, przycisk bez emoji.
  const tiles = shopTiles({
    profile: { cosmetics: { unlocked: ["none"], selected: "none" } },
    academy: { feathers: 10, level: 1 },
    wallet: { saldo: 0, wydano: 0, kupione: {} },
    cosmetics,
    games: ["farma", "trojki"],
    dayKey: "2026-12-06",
  });
  assert.ok(tiles.length > 80);
  for (const tile of tiles) {
    const art = tileArt(tile);
    assert.doesNotMatch(art, emoji, tile.id);
    if (!tile.colors)
      assert.match(
        art,
        /^<span class="dz-tile-icon" aria-hidden="true"><svg class="dz-icon-svg" viewBox="0 0 40 40" aria-hidden="true"/,
        tile.id,
      );
    assert.doesNotMatch(tileButton({ ...tile, locked: true, level: 3 }), emoji, tile.id);
    assert.doesNotMatch(tileButton(tile), emoji, tile.id);
  }
  // Skórka „Duszek” — kafelek z duszkiem w prześcieradle (nie głowa sowy w białych kolorach jak Śnieżna).
  const ghost = tiles.find((tile) => tile.id === "skorka:duszek");
  assert.equal(ghost.pattern, "duszek");
  assert.match(tileArt(ghost), /^<svg class="dz-tile-swatch" viewBox="0 0 44 44"/);
  assert.match(tileArt(ghost), /#f8f9fd/);
  assert.doesNotMatch(tileArt(ghost), /<circle cx="22" cy="24" r="17"/, "nie okrągła głowa sowy");
  assert.match(tileArt(tiles.find((tile) => tile.id === "skorka:lodowa")), /<circle cx="22" cy="24" r="17"/);
  // Skórka z Sowiego Eventu: bez nagrody nie ma jej w Butiku; z nagrodą — kafelek w kapeluszu, „masz”.
  assert.equal(
    tiles.find((tile) => tile.id === "skorka:noir"),
    undefined,
  );
  const noir = shopTiles({ profile: { eventy: { nagrody: { "skorka:noir": 1 } } }, wallet: null, cosmetics: {} }).find(
    (tile) => tile.id === "skorka:noir",
  );
  assert.deepEqual([noir.owned, noir.wearable, noir.ready, noir.section], [true, true, true, "skorki"]);
  assert.match(tileArt(noir), /^<svg class="dz-tile-swatch" viewBox="0 0 44 44"/);
  assert.doesNotMatch(tileArt(noir), /<circle cx="22" cy="24" r="17"/);
  assert.equal(
    tiles.find((tile) => tile.id === "skorka:alchemik"),
    undefined,
  );
  const alchemik = shopTiles({
    profile: { eventy: { nagrody: { "skorka:alchemik": 1 } } },
    wallet: null,
    cosmetics: {},
  }).find((tile) => tile.id === "skorka:alchemik");
  assert.deepEqual([alchemik.owned, alchemik.wearable, alchemik.section], [true, true, "skorki"]);
  assert.match(tileArt(alchemik), /^<svg class="dz-tile-swatch" viewBox="0 0 44 44"/);
  assert.notEqual(tileArt(alchemik), tileArt(noir));
  assert.equal(
    tiles.find((tile) => tile.id === "skorka:czarodziej"),
    undefined,
  );
  const czarodziej = shopTiles({
    profile: { eventy: { nagrody: { "skorka:czarodziej": 1 } } },
    wallet: null,
    cosmetics: {},
  }).find((tile) => tile.id === "skorka:czarodziej");
  assert.deepEqual([czarodziej.owned, czarodziej.wearable, czarodziej.section], [true, true, "skorki"]);
  assert.match(tileArt(czarodziej), /^<svg class="dz-tile-swatch" viewBox="0 0 44 44"/);
  assert.notEqual(tileArt(czarodziej), tileArt(alchemik));
  // Każdy strój z Sowiego Eventu: w Butiku dopiero po zdobyciu, z własną główką.
  const stroje = EVENTY.flatMap(({ nagrody }) => nagrody).filter((id) => id.startsWith("skorka:"));
  assert.ok(stroje.length >= 6);
  const zdobyte = shopTiles({
    profile: { eventy: { nagrody: Object.fromEntries(stroje.map((id) => [id, 1])) } },
    wallet: null,
    cosmetics: {},
  });
  for (const id of stroje) {
    assert.ok(!tiles.some((tile) => tile.id === id), `${id} widać bez nagrody`);
    const stroj = zdobyte.find((tile) => tile.id === id);
    assert.deepEqual([stroj.owned, stroj.wearable, stroj.section], [true, true, "skorki"], id);
    assert.match(tileArt(stroj), /^<svg class="dz-tile-swatch" viewBox="0 0 44 44"/, id);
  }
  assert.equal(new Set(stroje.map((id) => tileArt(zdobyte.find((tile) => tile.id === id)))).size, stroje.length);
  // Packa — siateczka (żółta) i rączka (czerwona) jak w grze, nie mucha 🪰.
  const packa = tiles.find((tile) => tile.id === "farma:packa");
  assert.match(packa.icon, /#f4c542/);
  assert.match(packa.icon, /#e8465a/);
  // Ikonki interfejsu: piórko (waluta i filtr „Za piórka”), kłódka, ogłoszenie, klepsydra, jajko, reklama, sówka.
  for (const name of icons.UI_ICON_IDS) {
    assert.match(icons.uiIcon(name), /^<svg class="dz-icon-svg" viewBox="0 0 40 40"/, name);
    assert.match(icons.uiIcon(name, { inline: true }), /^<svg class="dz-icon-svg is-inline"/, name);
  }
  assert.deepEqual(
    SHOP_FILTERS.map((filter) => filter.label),
    ["Wszystko", "Za piórka", "Premium"],
  );
  // Ozdoba Dziupli spoza listy rysunków dostaje ikonkę swojego miejsca, nieznana rzecz — prezent.
  assert.equal(icons.shopIcon("dziupla:nowa-lampa", "sufit"), icons.shopIcon("dziupla:sufit-zyrandol"));
  assert.equal(icons.shopIcon("cos:nowego"), icons.uiIcon("prezent"));
  // Źródła Butiku (Dziupla, doładowanie, Dekorator, zakładka „Sowa”) nie wstawiają już emoji w ikonki.
  for (const file of [
    "../../shared/dziupla/butik.js",
    "../../shared/dziupla/doladuj.js",
    "../../shared/dziupla/dekorator.js",
  ]) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8")
      .split("\n")
      .filter((row) => !row.trim().startsWith("//") && !row.trim().startsWith("*"));
    for (const row of source) {
      assert.doesNotMatch(row, /[🪶🔒📣⏳🦉🥚📺🎁🐐📸📶🎉✨]/u, `${file}: ${row.trim().slice(0, 60)}`);
    }
  }
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  const shopCard = owlTab.slice(owlTab.indexOf("function shopCard()"), owlTab.indexOf("// Potwierdzenie zakupu"));
  assert.doesNotMatch(shopCard, emoji);
});

// Dekorator Dziupli działa od etapu D4 — dopisek w Sowim Butiku nie może obiecywać go „wkrótce” (błąd z audytu A1d).
test("Sowi Butik: dopisek w zakładce Dziupla prowadzi do Dekoratora („Dekoruj”), bez „wkrótce”", async () => {
  const { DZIUPLA_TAB_NOTE } = await import("../../shared/dziupla/butik.js");
  assert.equal(typeof DZIUPLA_TAB_NOTE, "string");
  assert.match(DZIUPLA_TAB_NOTE, /Dekoratorze Dziupli/);
  assert.match(DZIUPLA_TAB_NOTE, /„Dekoruj”/);
  assert.doesNotMatch(DZIUPLA_TAB_NOTE, /wkrótce/i);
});
