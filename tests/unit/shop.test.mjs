// Testy jednostkowe Sowiego Butiku (shared/meta/shop.js) i gatunków sów (shared/world/species.js), E9c.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  APOLOGY,
  apologyDue,
  buy,
  GOAT_LEVELS,
  goatTimeFactor,
  grantApology,
  linkSpecies,
  lookState,
  OUTFIT_PRICES,
  owlLook,
  reconcileLooks,
  skinTransform,
  selectLook,
  SAVE_DELAY_MS,
  selectSpecies,
  selectedSpecies,
  shopOffer,
  shopState,
  SPECIES_PRICES,
} from "../../shared/meta/shop.js";
import {
  DEFAULT_SPECIES,
  GHOST_SHEET_SVG,
  ALCHEMIK_BODY_SVG,
  ALCHEMIK_PALETTE,
  CZARODZIEJ_BODY_SVG,
  CZARODZIEJ_PALETTE,
  NOIR_BODY_SVG,
  NOIR_PALETTE,
  OWL_PALETTE,
  ghostTransform,
  paletteTransform,
  recolorOwl,
  recolorWith,
  SPECIES,
  speciesTransform,
} from "../../shared/world/species.js";
import { COSMETIC_SPRITES } from "../../shared/world/owl.js";
import { itemById } from "../../shared/meta/wypluffki.js";
import { EVENTY } from "../../SowieEventy/rejestr.js";

// Zdarzenia okna (sowie:shop-changed) — w Node globalThis nie jest celem zdarzeń.
const events = new EventTarget();
globalThis.addEventListener = events.addEventListener.bind(events);
globalThis.removeEventListener = events.removeEventListener.bind(events);
globalThis.dispatchEvent = events.dispatchEvent.bind(events);

// Plik SVG z assets/svg/ jako tekst.
const svg = (file) => readFileSync(new URL(`../../assets/svg/${file}`, import.meta.url), "utf8");

// Chmura w pamięci (jak SowieCloud: profile, updateProfile, isReady) i Akademia z piórkami.
function fakeCloud(profile = {}) {
  const state = { cosmetics: { unlocked: ["none", "bow"], selected: "none" }, ...profile };
  let saves = 0;
  let lastDelay;
  return {
    profile: () => state,
    isReady: () => true,
    updateProfile(mutator, options = {}) {
      mutator(state);
      saves += 1;
      lastDelay = options.delayMs;
    },
    saves: () => saves,
    lastDelay: () => lastDelay,
  };
}
// Akademia z piórkami i poziomem (wydawanie piórek).
function fakeAcademy(feathers, level = 1) {
  const data = { feathers, level };
  return {
    snapshot: () => ({ ...data }),
    spend(cost) {
      if (data.feathers < cost) return false;
      data.feathers -= cost;
      return true;
    },
    feathers: () => data.feathers,
  };
}

test("gatunki: 7 sów (Sówka + 6 z Analizy 2), pełne palety, ceny i poziomy w Butiku", () => {
  assert.deepEqual(
    SPECIES.map((item) => item.label),
    ["Sówka", "Puszczyk", "Pójdźka", "Uszatka", "Płomykówka", "Śnieżna", "Puchacz"],
  );
  assert.equal(DEFAULT_SPECIES, "sowka");
  for (const item of SPECIES) {
    assert.deepEqual(Object.keys(item.colors).sort(), Object.keys(OWL_PALETTE).sort(), item.id);
    for (const color of Object.values(item.colors)) assert.match(color, /^#[0-9a-f]{6}$/, item.id);
    if (item.id !== DEFAULT_SPECIES) assert.ok(SPECIES_PRICES[item.id]?.price > 0, item.id);
  }
  // Ceny rosną razem z wymaganym poziomem Akademii.
  const offers = Object.values(SPECIES_PRICES);
  for (let index = 1; index < offers.length; index += 1) {
    assert.ok(offers[index].price > offers[index - 1].price && offers[index].level > offers[index - 1].level);
  }
});

test("przekolorowanie: tylko kolory Sówki w plikach sowa/*.svg, jedno przejście, kontur bez zmian", () => {
  const body = svg("sowa/cialo.svg");
  const snowy = recolorOwl(body, "sniezna");
  for (const color of Object.values(OWL_PALETTE)) assert.ok(!snowy.toLowerCase().includes(color), color);
  assert.ok(snowy.includes("#eef1f6") && snowy.includes("#3b2f4a") && snowy.includes("#ff9fb2"));
  assert.equal(recolorOwl(body, "sowka"), body);
  assert.equal(recolorOwl(body, "nie-ma"), body);
  assert.equal(recolorOwl("#B07A52", "puszczyk"), "#8c7b6b", "wielkość liter bez znaczenia");
  assert.equal(speciesTransform("sowka"), null);
  assert.equal(speciesTransform("nie-ma"), null);
  const transform = speciesTransform("puchacz");
  assert.notEqual(transform("sowa/skrzydlo-lewe.svg", svg("sowa/skrzydlo-lewe.svg")), svg("sowa/skrzydlo-lewe.svg"));
  const goat = svg("kozki/koza-skok.svg");
  assert.equal(transform("kozki/koza-skok.svg", goat), goat, "inne grafiki bez zmian");
});

test("stan Butiku: domyślny, odporny na złe dane; mnożnik kózek z poziomu ulepszenia", () => {
  assert.deepEqual(shopState({}), {
    version: 1,
    species: { owned: ["sowka"], selected: "sowka" },
    goatLevel: 0,
    purchases: {},
  });
  const messy = shopState({
    shop: { species: { owned: ["puszczyk", 7, "nie-ma"], selected: "uszatka" }, goatLevel: 9 },
  });
  assert.deepEqual(messy.species, { owned: ["sowka", "puszczyk"], selected: "sowka" });
  assert.equal(messy.goatLevel, GOAT_LEVELS.length);
  assert.equal(goatTimeFactor({}), 1);
  assert.equal(goatTimeFactor({ shop: { goatLevel: 2 } }), 1.4);
  assert.equal(selectedSpecies({ shop: { species: { owned: ["puchacz"], selected: "puchacz" } } }), "puchacz");
});

test("oferta: posiadane, zablokowane poziomem i dostępne za piórka", () => {
  const profile = { cosmetics: { unlocked: ["none", "bow", "glasses"] }, shop: { goatLevel: 1 } };
  const offer = shopOffer(profile, { feathers: 45, level: 2 }, { glasses: { label: "Okulary" } });
  assert.equal(offer.feathers, 45);
  assert.equal(offer.outfits.length, Object.keys(OUTFIT_PRICES).length);
  assert.equal(offer.outfits.find((item) => item.key === "glasses").owned, true);
  assert.equal(offer.outfits.find((item) => item.key === "glasses").label, "Okulary");
  assert.equal(offer.outfits.find((item) => item.key === "crown").affordable, false);
  const species = Object.fromEntries(offer.species.map((item) => [item.key, item]));
  assert.equal(species.sowka.owned && species.sowka.selected, true);
  assert.equal(species.puszczyk.affordable, true);
  assert.equal(species.pojdzka.affordable, false, "50 piórek > 45");
  assert.equal(species.uszatka.locked, true, "poziom 3");
  assert.deepEqual(offer.goat.next, {
    id: "goat:2",
    key: "2",
    label: "Kózki ×1.4",
    price: 60,
    owned: false,
    level: 1,
    locked: false,
    affordable: false,
  });
  // Każdy strój z cennika ma nakładkę w garderobie.
  for (const key of Object.keys(OUTFIT_PRICES)) assert.ok(COSMETIC_SPRITES[key], key);
});

test("zakupy: piórka z Akademii, strój do garderoby, gatunek wybrany od razu, kolejne poziomy kózek", () => {
  const cloud = fakeCloud();
  const academy = fakeAcademy(200, 3);
  const events = [];
  globalThis.addEventListener("sowie:shop-changed", () => events.push("changed"));
  assert.deepEqual(buy("outfit:crown", { cloud, academy, now: () => 5 }), { ok: true });
  assert.ok(cloud.profile().cosmetics.unlocked.includes("crown"));
  assert.equal(academy.feathers(), 120);
  assert.deepEqual(buy("outfit:crown", { cloud, academy }), { ok: false, reason: "owned" });
  assert.deepEqual(buy("species:puchacz", { cloud, academy }), { ok: false, reason: "level" });
  assert.deepEqual(buy("species:uszatka", { cloud, academy, now: () => 6 }), { ok: true });
  assert.deepEqual(cloud.profile().shop.species, { owned: ["sowka", "uszatka"], selected: "uszatka" });
  assert.deepEqual(cloud.profile().shop.purchases, { "outfit:crown": 5, "species:uszatka": 6 });
  assert.deepEqual(buy("goat:2", { cloud, academy }), { ok: false, reason: "unknown" }, "najpierw poziom 1");
  assert.deepEqual(buy("goat:1", { cloud, academy }), { ok: true });
  assert.equal(goatTimeFactor(cloud.profile()), 1.2);
  assert.deepEqual(buy("goat:2", { cloud, academy }), { ok: false, reason: "feathers" });
  assert.equal(academy.feathers(), 30, "nieudany zakup nie zabiera piórek");
  assert.deepEqual(buy("outfit:crown", { cloud: { ...cloud, isReady: () => false }, academy }), {
    ok: false,
    reason: "offline",
  });
  assert.equal(selectSpecies("sowka", { cloud }), true);
  assert.equal(selectSpecies("sowka", { cloud }), false, "już wybrana");
  assert.equal(selectSpecies("puchacz", { cloud }), false, "nieposiadana");
  assert.equal(selectedSpecies(cloud.profile()), "sowka");
  assert.equal(events.length, 4);
});

test("uwaga G3: gatunki i kózki także z dziennika zakupów, wybór i zakup zapisują się od razu", () => {
  // Tablica posiadanych gatunków nadpisana zapisem ze strony ze starszym profilem — dziennik zakupów ma Płomykówkę.
  const profile = {
    shop: {
      species: { owned: ["sowka", "sniezna"], selected: "sniezna" },
      goatLevel: 0,
      purchases: { "species:sniezna": 1, "species:plomykowka": 2, "goat:1": 3, "species:nie-ma": 4 },
    },
  };
  assert.deepEqual(shopState(profile).species, { owned: ["sowka", "sniezna", "plomykowka"], selected: "sniezna" });
  assert.equal(shopState(profile).goatLevel, 1);
  const cloud = fakeCloud(profile);
  assert.equal(selectSpecies("plomykowka", { cloud }), true, "Płomykówkę da się wybrać");
  assert.ok(SAVE_DELAY_MS <= 1000);
  assert.equal(cloud.lastDelay(), SAVE_DELAY_MS, "wybór zapisuje się od razu, a nie po 30 s");
  assert.deepEqual(cloud.profile().shop.species, {
    owned: ["sowka", "sniezna", "plomykowka"],
    selected: "plomykowka",
  });
  assert.deepEqual(buy("species:puszczyk", { cloud, academy: fakeAcademy(100, 6), now: () => 9 }), { ok: true });
  assert.equal(cloud.lastDelay(), SAVE_DELAY_MS, "zakup zapisuje się od razu");
  assert.deepEqual(cloud.profile().shop.species.owned, ["sowka", "sniezna", "plomykowka", "puszczyk"]);
});

test("uwaga G3: przeprosinowe piórka — raz, tylko z zakupem gatunku sprzed poprawki", () => {
  const academy = () => {
    const awards = {};
    let feathers = 0;
    return {
      snapshot: () => ({ awards: { ...awards }, feathers }),
      award(id, xp, amount) {
        if (!awards[id]) {
          awards[id] = 1;
          feathers += amount;
        }
        return true;
      },
      feathers: () => feathers,
    };
  };
  const tester = academy();
  const before = fakeCloud({ shop: { purchases: { "species:sniezna": APOLOGY.before - 60_000 } } });
  assert.equal(apologyDue(before.profile()), true);
  assert.equal(grantApology({ cloud: before, academy: tester }), true);
  assert.equal(grantApology({ cloud: before, academy: tester }), false, "tylko raz");
  assert.equal(tester.feathers(), APOLOGY.feathers);
  assert.equal(APOLOGY.feathers, 50);
  const after = fakeCloud({ shop: { purchases: { "species:sniezna": APOLOGY.before + 60_000, "outfit:crown": 1 } } });
  assert.equal(apologyDue(after.profile()), false, "zakup po poprawce i strój — bez przeprosin");
  assert.equal(grantApology({ cloud: fakeCloud({}), academy: academy() }), false, "bez zakupów — nic");
  assert.equal(grantApology({ cloud: { ...before, isReady: () => false }, academy: academy() }), false);
});

test("linkSpecies: atlas dostaje przekolorowanie po wczytaniu chmury i po zmianie w Butiku", async () => {
  const cloud = fakeCloud({ shop: { species: { owned: ["puszczyk"], selected: "puszczyk" } } });
  let reload = null;
  cloud.ready = Promise.resolve();
  cloud.onProfileReload = (listener) => (reload = listener);
  const calls = [];
  const atlas = {
    setTransform(fn) {
      calls.push(fn);
      return Promise.resolve(true);
    },
  };
  const changes = [];
  const off = linkSpecies(atlas, { getCloud: () => cloud, onChange: (species) => changes.push(species) });
  await cloud.ready;
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls.length, 1);
  assert.equal(calls[0]("sowa/cialo.svg", "#b07a52"), "#8c7b6b");
  assert.deepEqual(changes, ["species:puszczyk"]);
  reload();
  assert.equal(calls.length, 1, "ten sam gatunek — bez przebudowy");
  selectSpecies("sowka", { cloud });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls.length, 2);
  assert.equal(calls[1], null, "Sówka — bez przekolorowania");
  off();
  cloud.profile().shop.species.selected = "puszczyk";
  reload();
  assert.equal(calls.length, 2, "po odłączeniu nic");
});

test("W4: stan Butiku zachowuje inne pola `profil.shop` (wygląd za Wypluffki, „wpłynęło…”) przy zakupie za piórka", () => {
  const cloud = fakeCloud({
    shop: { wyglad: { skorka: "skorka:zlota" }, bank: { widziane: 5 }, purchases: {}, nowe: { x: 1 } },
  });
  assert.deepEqual(shopState(cloud.profile()).wyglad, { skorka: "skorka:zlota" });
  const result = buy("species:puszczyk", { cloud, academy: fakeAcademy(100, 1) });
  assert.equal(result.ok, true);
  const shop = cloud.profile().shop;
  assert.deepEqual(shop.wyglad, { skorka: "skorka:zlota" });
  assert.deepEqual(shop.bank, { widziane: 5 });
  assert.deepEqual(shop.nowe, { x: 1 }, "nieznane pola zostają — nic nie ginie");
});

test("W4: wygląd za Wypluffki — tylko znane rzeczy swojego rodzaju; wybór, zdjęcie i cofnięcie po zwrocie", () => {
  assert.deepEqual(lookState({}), { skorka: null, slad: null, glos: null, taniec: null });
  assert.deepEqual(lookState({ shop: { wyglad: { skorka: "stroj:pirat", slad: "slad:nutki", glos: "nie:ma" } } }), {
    skorka: null,
    slad: "slad:nutki",
    glos: null,
    taniec: null,
  });
  const cloud = fakeCloud();
  assert.equal(selectLook("skorka", "stroj:pirat", { cloud }), false, "rzecz innego rodzaju");
  assert.equal(selectLook("skorka", "skorka:lodowa", { cloud }), true);
  assert.equal(cloud.lastDelay(), SAVE_DELAY_MS);
  assert.equal(selectLook("skorka", "skorka:lodowa", { cloud }), false, "bez zmiany");
  assert.equal(lookState(cloud.profile()).skorka, "skorka:lodowa");
  // Zwrot w panelu admina: skórki nie ma już w portfelu → „bez skórki”. Nieznany portfel — bez zmian.
  cloud.bank = { known: () => false };
  assert.deepEqual(reconcileLooks({ cloud, wallet: { kupione: {}, wydano: 0 } }), []);
  cloud.bank = { known: () => true };
  assert.deepEqual(reconcileLooks({ cloud, wallet: { kupione: { "skorka:lodowa": { at: 1 } }, wydano: 0 } }), []);
  assert.deepEqual(reconcileLooks({ cloud, wallet: { kupione: {}, wydano: 0 } }), ["skorka"]);
  assert.equal(lookState(cloud.profile()).skorka, null);
});

test("skórka z Sowiego Eventu zostaje, choć nie ma jej w portfelu; bez nagrody w profilu wraca do „bez”", () => {
  const cloud = fakeCloud({
    shop: { wyglad: { skorka: "skorka:noir" } },
    eventy: { nagrody: { "skorka:noir": 1 } },
  });
  cloud.bank = { known: () => true };
  assert.deepEqual(reconcileLooks({ cloud, wallet: { kupione: {}, wydano: 0 } }), []);
  assert.equal(lookState(cloud.profile()).skorka, "skorka:noir");
  delete cloud.profile().eventy;
  assert.deepEqual(reconcileLooks({ cloud, wallet: { kupione: {}, wydano: 0 } }), ["skorka"]);
});

test("skórka „Sowa Alchemik”: gogle i peleryna, liliowe skrzydła, oczy bez zmian", () => {
  const look = owlLook({ shop: { wyglad: { skorka: "skorka:alchemik" } } });
  assert.equal(look.key, "skorka:skorka:alchemik:");
  assert.equal(look.transform("sowa/cialo.svg", svg("sowa/cialo.svg")), ALCHEMIK_BODY_SVG);
  const wings = look.transform("sowa/skrzydlo-lewe.svg", svg("sowa/skrzydlo-lewe.svg"));
  assert.match(wings, new RegExp(ALCHEMIK_PALETTE.dark));
  assert.equal(look.transform("sowa/oczy.svg", svg("sowa/oczy.svg")), svg("sowa/oczy.svg"));
  assert.equal(look.transform("kozki/koza.svg", "#b07a52"), "#b07a52");
  assert.match(ALCHEMIK_BODY_SVG, /viewBox="0 0 128 128"/);
  assert.doesNotMatch(ALCHEMIK_BODY_SVG, /undefined|NaN|<(text|image|style)/);
});

test("skórka „Sowa Czarodziej”: szata, okulary i czapka, granatowe rękawy, oczy bez zmian", () => {
  const look = owlLook({ shop: { wyglad: { skorka: "skorka:czarodziej" } } });
  assert.equal(look.key, "skorka:skorka:czarodziej:");
  assert.equal(look.transform("sowa/cialo.svg", svg("sowa/cialo.svg")), CZARODZIEJ_BODY_SVG);
  const wings = look.transform("sowa/skrzydlo-lewe.svg", svg("sowa/skrzydlo-lewe.svg"));
  assert.match(wings, new RegExp(CZARODZIEJ_PALETTE.dark));
  assert.equal(look.transform("sowa/oczy.svg", svg("sowa/oczy.svg")), svg("sowa/oczy.svg"));
  assert.equal(look.transform("kozki/koza.svg", "#b07a52"), "#b07a52");
  assert.match(CZARODZIEJ_BODY_SVG, /viewBox="0 0 128 128"/);
  assert.doesNotMatch(CZARODZIEJ_BODY_SVG, /undefined|NaN|<(text|image|style)/);
});

test("stroje z Sowich Eventów: każdy ma własny tułów 128 × 128, reszta Sówki w jego kolorach, oczy i kózki bez zmian", () => {
  const stroje = EVENTY.flatMap(({ nagrody }) => nagrody).filter((id) => id.startsWith("skorka:"));
  const tulowia = stroje.map((id) => {
    const look = owlLook({ shop: { wyglad: { skorka: id } } });
    assert.equal(look.key, `skorka:${id}:`);
    const tulow = look.transform("sowa/cialo.svg", svg("sowa/cialo.svg"));
    assert.match(tulow, /viewBox="0 0 128 128"/, id);
    assert.doesNotMatch(tulow, /undefined|NaN|<(text|image|style)/, id);
    const { dark } = itemById(id).colors;
    assert.match(look.transform("sowa/skrzydlo-lewe.svg", svg("sowa/skrzydlo-lewe.svg")), new RegExp(dark), id);
    assert.equal(look.transform("sowa/oczy.svg", svg("sowa/oczy.svg")), svg("sowa/oczy.svg"), id);
    assert.equal(look.transform("kozki/koza.svg", "#b07a52"), "#b07a52", id);
    return tulow;
  });
  assert.equal(new Set([...tulowia, svg("sowa/cialo.svg")]).size, stroje.length + 1);
});

test("skórka „Sowa Noir”: kapelusz i prochowiec w szarościach, skrzydła przekolorowane, oczy bez zmian", () => {
  const look = owlLook({ shop: { wyglad: { skorka: "skorka:noir" } } });
  assert.equal(look.key, "skorka:skorka:noir:");
  assert.equal(look.transform("sowa/cialo.svg", svg("sowa/cialo.svg")), NOIR_BODY_SVG);
  assert.match(look.transform("sowa/skrzydlo-lewe.svg", svg("sowa/skrzydlo-lewe.svg")), new RegExp(NOIR_PALETTE.dark));
  assert.equal(look.transform("sowa/oczy.svg", svg("sowa/oczy.svg")), svg("sowa/oczy.svg"));
  assert.equal(look.transform("kozki/koza.svg", "#b07a52"), "#b07a52");
  assert.match(NOIR_BODY_SVG, /viewBox="0 0 128 128"/);
  // Same szarości: składowe koloru prawie równe (kontur #3b2f4a jest wspólny dla całego Sowiego Świata).
  for (const [color] of NOIR_BODY_SVG.matchAll(/#[0-9a-f]{6}/g)) {
    if (color === "#3b2f4a") continue;
    const parts = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
    assert.ok(Math.max(...parts) - Math.min(...parts) <= 20, color);
  }
});

test("W4: skórka przykrywa gatunek we wszystkich grach (owlLook); Mityczny Puch — paleta dnia", () => {
  const body = svg("sowa/cialo.svg");
  const species = owlLook({ shop: { species: { owned: ["puszczyk"], selected: "puszczyk" } } });
  assert.equal(species.key, "species:puszczyk");
  assert.equal(species.transform("sowa/cialo.svg", body), speciesTransform("puszczyk")("sowa/cialo.svg", body));
  assert.equal(owlLook({}).transform, null);
  const skin = owlLook({
    shop: { species: { owned: ["puszczyk"], selected: "puszczyk" }, wyglad: { skorka: "skorka:zlota" } },
  });
  assert.equal(skin.key, "skorka:skorka:zlota:");
  assert.match(skin.transform("sowa/cialo.svg", body), /#e0b33a/i);
  assert.equal(skin.transform("kozki/koza-skok.svg", "#b07a52"), "#b07a52", "inne grafiki bez zmian");
  const mythic = { shop: { wyglad: { skorka: "skorka:mityczny-puch" } } };
  const monday = owlLook(mythic, Date.UTC(2026, 10, 30, 12));
  const tuesday = owlLook(mythic, Date.UTC(2026, 11, 1, 12));
  assert.notEqual(monday.key, tuesday.key);
  assert.notEqual(monday.transform("sowa/cialo.svg", body), tuesday.transform("sowa/cialo.svg", body));
  // recolorWith: brakujący klucz zostawia kolor oryginalny; paleta Sówki — bez zmian.
  assert.equal(recolorWith("#b07a52 #f59e3b", { body: "#000000" }), "#000000 #f59e3b");
  assert.equal(paletteTransform(OWL_PALETTE), null);
});

test("skórka „Duszek” (2026-12-13): Sówka w prześcieradle — inny kształt niż Śnieżna, oczy i skrzydła przez dziury", () => {
  const ghost = itemById("skorka:duszek");
  assert.equal(ghost.pattern, "duszek");
  assert.match(ghost.text, /prześcieradl/);
  const body = svg("sowa/cialo.svg");
  const look = owlLook({
    shop: { species: { owned: ["sniezna"], selected: "sniezna" }, wyglad: { skorka: ghost.id } },
  });
  assert.equal(look.key, "skorka:skorka:duszek:");
  // Tułów → prześcieradło (nie przekolorowana Sówka); skrzydła, stopy, oczy i źrenice — Sówki, bez zmian.
  assert.equal(look.transform("sowa/cialo.svg", body), GHOST_SHEET_SVG);
  for (const file of ["sowa/skrzydlo-lewe.svg", "sowa/stopa-prawa.svg", "sowa/oczy.svg", "sowa/zrenice.svg"])
    assert.equal(look.transform(file, svg(file)), svg(file), file);
  assert.equal(look.transform("kozki/koza.svg", "#b07a52"), "#b07a52");
  assert.equal(skinTransform(ghost)("sowa/cialo.svg", body), ghostTransform()("sowa/cialo.svg", body));
  // Prześcieradło: ten sam kwadrat 128 × 128, kontur Sowiego Świata, dwie dziury na oczy w miejscu oczu Sówki
  // (46, 57) i (82, 57), szczeliny na skrzydła przy barkach (34, 68) i (94, 68), brzeg nad paluszkami (stopy do y 124).
  assert.match(GHOST_SHEET_SVG, /viewBox="0 0 128 128"/);
  assert.match(GHOST_SHEET_SVG, /stroke="#3b2f4a"/);
  assert.match(GHOST_SHEET_SVG, /M30 57 C30 46 37 40 46 40 C55 40 62 46 62 57/);
  assert.match(GHOST_SHEET_SVG, /M66 57 C66 46 73 40 82 40 C91 40 98 46 98 57/);
  assert.match(GHOST_SHEET_SVG, /cx="33" cy="73"/);
  assert.match(GHOST_SHEET_SVG, /cx="95" cy="73"/);
  assert.ok(!/#b07a52|#e2b98f|#f3e3c8/i.test(GHOST_SHEET_SVG), "bez brązowego tułowia i brzuszka Sówki");
  // Inne skórki — dalej przekolorowanie paletą.
  assert.match(skinTransform(itemById("skorka:lodowa"))("sowa/cialo.svg", body), /#a8d8f0/i);
});

test("W4: linkSpecies przebudowuje atlas po założeniu i zdjęciu skórki", async () => {
  const cloud = fakeCloud();
  cloud.ready = Promise.resolve();
  cloud.onProfileReload = () => {};
  const calls = [];
  const atlas = { setTransform: (fn) => (calls.push(fn), Promise.resolve(true)) };
  const off = linkSpecies(atlas, { getCloud: () => cloud });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls.length, 0, "Sówka bez skórki — bez przebudowy");
  selectLook("skorka", "skorka:cukrowa-wata", { cloud });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls.length, 1);
  assert.match(calls[0]("sowa/cialo.svg", "#b07a52"), /#f6b3d1/i);
  selectLook("skorka", null, { cloud });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls.length, 2);
  assert.equal(calls[1], null);
  off();
});
