// Sowia Farma — strojenie kopalni graczem-symulatorem (Analiza 9, rozdz. 14; etap K1). Uruchamiane ręcznie, nie w CI:
//   node scripts/farma-kopalnia-symulacja.mjs [dni = 30] [liczba farm = 6]
// Dla każdej klasy i farmy (inne ziarno): od 29. dnia (otwarcie kopalni) jedna wyprawa dziennie, a po każdej — zakupy
// w Kuźni, na które starcza rudy (Dziupaki liczone osobno — „potrzebne na Kuźnię”). Obok — dochód farmy w tych samych
// dniach z gracza-symulatora Farmy (sim/bot.js). Wynik: najgłębszy poziom, mediana głębokości wypraw, czy klasa
// doszła do strefy Grzybowej (poziom 20), Dziupaki z kopalni (bryłki, sakiewki, sprzedane kryształy i grzyby) i ich
// udział w dochodzie farmy (cel: najwyżej ok. 15%).
// Trzeci argument `drzewko` (etap P7, Analiza 9, rozdz. 10.6): Sówka ma od początku całe Sowie Drzewko (wszystkie
// przyjaźnie na 10 kwiatków i wszystkie pąki) — porównanie z wynikiem bez drzewka (cel: ≈ jeden–dwa poziomy
// ekwipunku z Kuźni, nie więcej):
//   node scripts/farma-kopalnia-symulacja.mjs 30 6 drzewko
// Trzeci argument `danie` (etap 4, KU4, Analiza 10, rozdz. 9): przed każdą wyprawą Sówka bierze w Koszyku na drogę
// danie ★★★ (domyślnie Zupę dyniową — +1 serduszko; inne: `danie:<przepis>`, np. `danie:gulaszGornika`) — porównanie
// z wynikiem bez dania (cel: mniej niż jeden poziom broni z Kuźni, ok. 0,5–1 poziomu kopalni głębiej):
//   node scripts/farma-kopalnia-symulacja.mjs 30 6 danie:plackiZiemniaczane
// Zmienna `KLASY` (nazwy po przecinku) liczy tylko wybrane klasy, np. kilka procesów naraz:
//   KLASY=postapo,wojowniczka node scripts/farma-kopalnia-symulacja.mjs 30 6
import { MINE_ITEMS } from "../SowiaFarma/data/items.js";
import { dishKey, recipeById } from "../SowiaFarma/data/recipes.js";
import { PEOPLE_IDS, PETALS_PER_FLOWER } from "../SowiaFarma/data/friends.js";
import { CLASSES, CLASS_IDS, GEAR, REWARD_CLASS_IDS, classKey, isSpecialClass } from "../SowiaFarma/data/mine.js";
import { BUDS, BUD_IDS } from "../SowiaFarma/data/tree.js";
import { befriend } from "../SowiaFarma/sim/friends.js";
import { botRun } from "../SowiaFarma/sim/mine-bot.js";
import { chooseMeal, equip, mineOf, setRewardClasses } from "../SowiaFarma/sim/mine.js";
import { openBud } from "../SowiaFarma/sim/tree.js";
import { simulate } from "../SowiaFarma/sim/bot.js";
import { defaultState } from "../SowiaFarma/state.js";

const days = Number(process.argv[2] || 30);
const farms = Number(process.argv[3] || 6);
const withTree = process.argv[4] === "drzewko";
const mealArg = /^danie(?::(\w+))?$/.exec(process.argv[4] || "");
const meal = mealArg ? dishKey(mealArg[1] || "zupaDyniowa", 3) : null;
if (mealArg && !recipeById(mealArg[1] || "zupaDyniowa")) throw new Error(`nie ma przepisu ${mealArg[1]}`);
// Mediana listy (pusta — 0).
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

/** Całe Sowie Drzewko: wszystkie przyjaźnie na 10 kwiatków (85 listków) i wszystkie pąki (62 listki). */
function growTree(state) {
  for (const id of PEOPLE_IDS) befriend(state, id, 10 * PETALS_PER_FLOWER, "symulator");
  const left = [...BUD_IDS];
  while (left.length) {
    const index = left.findIndex((id) => !BUDS[id].requires || state.tree.buds.includes(BUDS[id].requires));
    const [id] = left.splice(index, 1);
    if (!openBud(state, id).ok) throw new Error(`pąk ${id}`);
  }
}

// Zakupy w Kuźni: od najtańszych rzeczy klasy, na które starcza rudy w plecaku.
function forge(state, cls) {
  const mine = mineOf(state);
  let spent = 0;
  const offers = Object.values(GEAR)
    // Klasa premium (i klasa-nagroda) nie ma broni z Kuźni — gracz kuje bronie innych klas (siła broni premium = najlepsza z Kuźni).
    .filter((gear) => gear.price && (gear.classes.includes(cls) || (isSpecialClass(cls) && gear.slot === "bron")))
    .filter((gear) => !(mine.stash[gear.id] > 0))
    .sort((a, b) => a.price - b.price);
  for (const gear of offers) {
    const ore = Object.entries(gear.ore || {});
    if (!ore.every(([key, amount]) => (state.bag[key] || 0) >= amount)) continue;
    for (const [key, amount] of ore) state.bag[key] -= amount;
    mine.stash[gear.id] = 1;
    spent += gear.price;
    if (!gear.classes.includes(cls)) continue;
    const current = GEAR[mine.loadouts[cls][gear.slot]];
    if (!current || (gear.power || 0) >= (current.power || 0)) equip(state, cls, gear.slot, gear.id);
  }
  return spent;
}

// Klasa-nagroda z Sowiego Eventu — jak u gracza, który ją zdobył.
setRewardClasses(REWARD_CLASS_IDS);
const chosen = process.env.KLASY ? process.env.KLASY.split(",") : CLASS_IDS;
for (const cls of chosen) {
  const deepest = [];
  const depths = [];
  const shares = [];
  const coinShares = [];
  let reachedGrzybowa = 0;
  for (let farm = 1; farm <= farms; farm += 1) {
    const seed = `f-kop${String(farm).padStart(2, "0")}`;
    const farmRun = simulate(defaultState(seed), 28 + days);
    const before = simulate(defaultState(seed), 28).state.stats.earned;
    const farmIncome = farmRun.state.stats.earned - before;
    const state = defaultState(seed);
    state.day = 29;
    state.levels.plecak = 3;
    if (withTree) growTree(state);
    let forgeMoney = 0;
    let crystals = 0;
    for (let day = 0; day < days; day += 1) {
      // Przed wyprawą: 3 herbatki z rumianku na pas (60 Dz każda).
      const mine = mineOf(state);
      // Klasa premium (Wypluffki): jedna wyprawa z zapasu na każdą wyprawę symulatora (K9).
      if (CLASSES[cls].premium) mine.premium[classKey(cls)] = 1;
      mine.stash["mikstura:herbatka"] = 3;
      equip(state, cls, "pas", "mikstura:herbatka", 0);
      forgeMoney += 180;
      // Koszyk na drogę (KU4): jedno danie ★★★ na każdą wyprawę.
      if (meal) {
        state.bag[meal] = (state.bag[meal] || 0) + 1;
        chooseMeal(state, meal);
      }
      const result = botRun(state, cls);
      if (result) depths.push(result.deepest);
      for (const [key, amount] of Object.entries(state.bag)) {
        if (MINE_ITEMS[key]?.sell) {
          crystals += MINE_ITEMS[key].sell * amount;
          delete state.bag[key];
        }
      }
      forgeMoney += forge(state, cls);
      state.day += 1;
    }
    const mine = mineOf(state);
    const income = mine.earned + crystals;
    deepest.push(mine.best);
    if (mine.best >= 20) reachedGrzybowa += 1;
    shares.push(income / Math.max(1, farmIncome));
    coinShares.push(mine.earned / Math.max(1, farmIncome));
    console.log(
      `${cls} ${seed}: najgłębiej ${mine.best}, wypraw ${mine.runs}, bossy ${mine.bosses}, ćmy ${mine.mothsShooed}, ` +
        `(Dziupaki ${mine.earned}, kryształy i grzyby ${crystals}) ` +
        `kopalnia ${income} Dz (farma ${farmIncome} Dz, ${Math.round((income / Math.max(1, farmIncome)) * 100)}%), ` +
        `Kuźnia ${forgeMoney} Dz, Skrzynia: ${Object.keys(mine.stash).length} rzeczy`,
    );
  }
  console.log(
    `== ${cls}${withTree ? " (z całym drzewkiem)" : ""}${meal ? ` (z daniem ${meal})` : ""}: najgłębiej (mediana) ${median(deepest)}, wyprawa (mediana) ${median(depths)}, ` +
      `strefa Grzybowa: ${reachedGrzybowa}/${farms}, udział kopalni w dochodzie (mediana) ${Math.round(median(shares) * 100)}% ` +
      `(same Dziupaki z kopalni ${Math.round(median(coinShares) * 100)}%)`,
  );
}
