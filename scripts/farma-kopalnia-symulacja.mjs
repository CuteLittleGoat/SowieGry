// Sowia Farma — strojenie kopalni graczem-symulatorem (Analiza 9, rozdz. 14; etap K1). Uruchamiane ręcznie, nie w CI:
//   node scripts/farma-kopalnia-symulacja.mjs [dni = 30] [liczba farm = 6]
// Dla każdej klasy i farmy (inne ziarno): od 29. dnia (otwarcie kopalni) jedna wyprawa dziennie, a po każdej — zakupy
// w Kuźni, na które starcza rudy (Dziupaki liczone osobno — „potrzebne na Kuźnię”). Obok — dochód farmy w tych samych
// dniach z gracza-symulatora Farmy (sim/bot.js). Wynik: najgłębszy poziom, mediana głębokości wypraw, czy klasa
// doszła do strefy Grzybowej (poziom 20), Dziupaki z kopalni (bryłki, sakiewki, sprzedane kryształy i grzyby) i ich
// udział w dochodzie farmy (cel: najwyżej ok. 15%).
import { MINE_ITEMS } from "../SowiaFarma/data/items.js";
import { CLASSES, CLASS_IDS, GEAR, classKey } from "../SowiaFarma/data/mine.js";
import { botRun } from "../SowiaFarma/sim/mine-bot.js";
import { equip, mineOf } from "../SowiaFarma/sim/mine.js";
import { simulate } from "../SowiaFarma/sim/bot.js";
import { defaultState } from "../SowiaFarma/state.js";

const days = Number(process.argv[2] || 30);
const farms = Number(process.argv[3] || 6);
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

// Zakupy w Kuźni: od najtańszych rzeczy klasy, na które starcza rudy w plecaku.
function forge(state, cls) {
  const mine = mineOf(state);
  let spent = 0;
  const offers = Object.values(GEAR)
    // Klasa premium nie ma broni z Kuźni — gracz kuje bronie innych klas (siła broni premium = najlepsza z Kuźni).
    .filter((gear) => gear.price && (gear.classes.includes(cls) || (CLASSES[cls].premium && gear.slot === "bron")))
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

for (const cls of CLASS_IDS) {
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
    `== ${cls}: najgłębiej (mediana) ${median(deepest)}, wyprawa (mediana) ${median(depths)}, ` +
      `strefa Grzybowa: ${reachedGrzybowa}/${farms}, udział kopalni w dochodzie (mediana) ${Math.round(median(shares) * 100)}% ` +
      `(same Dziupaki z kopalni ${Math.round(median(coinShares) * 100)}%)`,
  );
}
