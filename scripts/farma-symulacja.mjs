// Sowia Farma — strojenie ekonomii graczem-symulatorem (Analiza 8, rozdz. 14). Uruchamiane ręcznie, nie w CI:
//   node scripts/farma-symulacja.mjs [dni = 120] [liczba farm = 8] [kuchnia | zagroda | pralnia | las]
// Dla każdej farmy (inne ziarno — inna pogoda i ceny) symulator (SowiaFarma/sim/bot.js) gra „rozsądnie” dzień po dniu.
// Wynik: dzień każdego kamienia milowego (lepsza konewka, naprawa szklarni, telewizor, płot, pole 6 × 4, pełne pole
// 10 × 8), mediana z farm, Dziupaki na końcu, liczba gatunków i dni z prezentem „bez pułapki” (powinno być 0).
// Cele z rozdz. 13.7: szklarnia 6.–9., konewka 8.–12., telewizor 10.–15., pełne pole 60.–80. dnia.
// Trzeci argument `kuchnia` (etap 4, KU5 — Analiza 10 rozdz. 9): symulator gotuje (dania z zamówień, do 25% plonów
// dnia w daniach, przepisy ze sklepów) i każda farma gra drugi raz bez kuchni. Na końcu tabela okresów po 56 dni:
// zarobek farmy na dzień (bez kuchni), zysk kuchni na dzień (sprzedaż dań i zamówienia na dania minus wartość
// składników na targu i zakup przepisów) i jego udział — cel z Analizy 10: ok. +5–7%.
// Tryb `zagroda` (etap 4, Z4 — Analiza 11 rozdz. 10): symulator gotuje i buduje Zagrodę zaraz po Kuchni (sadzi,
// głaszcze, gotuje dania z Zagrody). Tabela okresów: zarobek farmy na dzień, przychód z Zagrody na dzień (składniki
// sprzedane na surowo i sprzedane dania z Zagrody), jego udział (cel z Analizy 11: 5–12% przy pełnej Zagrodzie)
// i poziom Zagrody na koniec okresu. Każda farma gra też drugi raz z samą kuchnią — dla porównania Dziupaków na koniec
// (Zagroda kupiona wcześnie opóźnia rozbudowę pola, więc na krótką metę daje mniej).
// Tryb `pralnia` (etap 4, PR7 — Analiza 10 rozdz. 9): symulator gotuje i odnawia Pralnię pod Bąbelkiem zaraz po Kuchni
// (gdy przyjdzie list Wujka), co dzień wydaje kosze z lady. Tabela okresów: zarobek farmy na dzień (ta sama farma
// z samą kuchnią), zapłata za kosze na dzień, jej udział (cel z Analizy 10: 15–25% po otwarciu pralni) i kosze na dzień.
// Tryb `las` (Las za farmą, L6c — Analiza 13 rozdz. 6): symulator gotuje i co dzień chodzi do Lasu (chochliki, stos
// maili, runo, korytko dzików, trufle, latarenka, zabłąkana kózka), runo sprzedaje Florze, trufle na targu. Tabela
// okresów: zarobek farmy na dzień (ta sama farma z samą kuchnią), przychód z Lasu na dzień (runo, trufle i Dziupaki
// za nowe ćmy), jego udział (cel z Analizy 13: ok. 5–8%), udział trufli w przychodzie z Lasu (cel: najwyżej połowa)
// i zebrane runo na dzień.
import { simulate } from "../SowiaFarma/sim/bot.js";
import { defaultState } from "../SowiaFarma/state.js";

const days = Number(process.argv[2] || 120);
const farms = Number(process.argv[3] || 8);
const withPen = process.argv[4] === "zagroda";
const withLaundry = process.argv[4] === "pralnia";
const withForest = process.argv[4] === "las";
const withKitchen = process.argv[4] === "kuchnia" || withPen || withLaundry || withForest;
if (process.argv[4] && !withKitchen)
  throw new Error(`Nieznany tryb: ${process.argv[4]} (są: kuchnia, zagroda, pralnia, las)`);
const PERIOD = 56;
const periods = [];
const names = [
  "szklarnia",
  "konewka",
  "tv",
  "plot",
  "pole24",
  "poleMax",
  ...(withPen ? ["zagroda"] : []),
  ...(withLaundry ? ["pralnia"] : []),
];
const found = Object.fromEntries(names.map((name) => [name, []]));
// Suma i mediana listy (pusta — „—”).
const sum = (list) => list.reduce((total, value) => total + value, 0);
const median = (list) => {
  if (!list.length) return "—";
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

for (let farm = 1; farm <= farms; farm += 1) {
  const seed = `f-sym${String(farm).padStart(2, "0")}`;
  const started = Date.now();
  const result = simulate(defaultState(seed), days, {
    kitchen: withKitchen,
    pen: withPen,
    laundry: withLaundry,
    forest: withForest,
  });
  for (const name of names) if (result.milestones[name] !== undefined) found[name].push(result.milestones[name]);
  console.log(
    `${seed}: ${names.map((name) => `${name} ${result.milestones[name] ?? "—"}`).join(", ")} · ` +
      `Dziupaki ${result.state.money} · gatunki ${result.state.stats.species.length} · ` +
      `prezenty „bez pułapki” ${result.stuckDays} · ${Date.now() - started} ms`,
  );
  if (!withKitchen) continue;
  if (withForest) {
    // Ta sama farma z samą kuchnią — zarobek farmy bez Lasu w tych samych okresach.
    const base = simulate(defaultState(seed), days, { kitchen: true });
    const total = (key) => sum(result.days.map((entry) => entry.kitchen[key]));
    console.log(
      `  las: runo ${total("foraged")} (sprzedaż ${total("forest") - total("truffles")}), trufle ` +
        `${total("truffleCount")} (${total("truffles")}), ćmy ${total("moths")}, polany ${result.state.las.glades.length}, ` +
        `przegonione chochliki ${result.state.las.stats.imps}; Dziupaki ${result.state.money}, z samą kuchnią ` +
        `${base.state.money}`,
    );
    for (let start = 0; start < days; start += PERIOD) {
      const index = start / PERIOD;
      periods[index] ||= { farm: [], kitchen: [], level: [], truffles: [] };
      const span = Math.min(PERIOD, days - start);
      const slice = result.days.slice(start, start + PERIOD);
      const forest = sum(slice.map((entry) => entry.kitchen.forest + entry.kitchen.moths));
      periods[index].farm.push(sum(base.days.slice(start, start + PERIOD).map((entry) => entry.earned)) / span);
      periods[index].kitchen.push(forest / span);
      periods[index].level.push(sum(slice.map((entry) => entry.kitchen.foraged)) / span);
      periods[index].truffles.push((100 * sum(slice.map((entry) => entry.kitchen.truffles))) / Math.max(1, forest));
    }
    continue;
  }
  if (withLaundry) {
    // Ta sama farma z samą kuchnią — zarobek farmy bez pralni w tych samych okresach.
    const base = simulate(defaultState(seed), days, { kitchen: true });
    const baskets = sum(result.days.map((entry) => entry.kitchen.baskets));
    console.log(
      `  pralnia: ${baskets} koszy (★★★ ${sum(result.days.map((entry) => entry.kitchen.gold))}), zapłata ` +
        `${sum(result.days.map((entry) => entry.kitchen.laundry))}, ulepszenia pralni ` +
        `${sum(result.days.map((entry) => entry.kitchen.laundrySpent))}, poziomy: pralka ${result.state.levels.pralka || 0}` +
        `, suszarka ${result.state.levels.suszarka || 0}, lada ${result.state.levels.lada || 0}, sznurek ` +
        `${result.state.levels.sznurek || 0}, szyld ${result.state.levels.szyld || 0}; Dziupaki ${result.state.money}, ` +
        `z samą kuchnią ${base.state.money}`,
    );
    for (let start = 0; start < days; start += PERIOD) {
      const index = start / PERIOD;
      periods[index] ||= { farm: [], kitchen: [], level: [] };
      const span = Math.min(PERIOD, days - start);
      const slice = result.days.slice(start, start + PERIOD);
      periods[index].farm.push(sum(base.days.slice(start, start + PERIOD).map((entry) => entry.earned)) / span);
      periods[index].kitchen.push(sum(slice.map((entry) => entry.kitchen.laundry)) / span);
      periods[index].level.push(sum(slice.map((entry) => entry.kitchen.baskets)) / span);
    }
    continue;
  }
  if (withPen) {
    // Ta sama farma z samą kuchnią — dla porównania Dziupaków i zarobku.
    const base = simulate(defaultState(seed), days, { kitchen: true });
    const sold = sum(result.days.map((entry) => entry.kitchen.penSales));
    const cooked = sum(result.days.map((entry) => entry.kitchen.penCooked));
    console.log(
      `  zagroda: poziom ${result.state.levels.zagroda || 0}, ${result.state.stats.zagroda || 0} składników, ` +
        `${cooked} dań z Zagrody, składniki na surowo ${sold}, wydane ` +
        `${sum(result.days.map((entry) => entry.kitchen.penSpent))}, pogłaskane ${result.state.stats.petted}, jajka ` +
        `${result.state.stats.eggs}; Dziupaki ${result.state.money} (zarobek ${result.state.stats.earned}), z samą ` +
        `kuchnią ${base.state.money} (zarobek ${base.state.stats.earned})`,
    );
    for (let start = 0; start < days; start += PERIOD) {
      const index = start / PERIOD;
      periods[index] ||= { farm: [], kitchen: [], level: [] };
      const span = Math.min(PERIOD, days - start);
      const slice = result.days.slice(start, start + PERIOD);
      periods[index].farm.push(sum(slice.map((entry) => entry.earned)) / span);
      periods[index].kitchen.push(sum(slice.map((entry) => entry.kitchen.penSales + entry.kitchen.penDishes)) / span);
      periods[index].level.push(slice.at(-1).level);
    }
    continue;
  }
  // Ta sama farma bez kuchni — zarobek samej farmy w tych samych okresach.
  const plain = simulate(defaultState(seed), days);
  const kitchen = result.days.map(
    (entry) => entry.kitchen.sales + entry.kitchen.orders - entry.kitchen.ingredients - entry.kitchen.recipes,
  );
  const cooked = result.days.reduce((sum, entry) => sum + entry.kitchen.cooked, 0);
  console.log(
    `  kuchnia: ${cooked} dań, sprzedaż ${sum(result.days.map((entry) => entry.kitchen.sales))}, zamówienia ` +
      `${sum(result.days.map((entry) => entry.kitchen.orders))}, składniki ${Math.round(
        sum(result.days.map((entry) => entry.kitchen.ingredients)),
      )}, przepisy ${sum(result.days.map((entry) => entry.kitchen.recipes))}; Dziupaki bez kuchni ${plain.state.money}`,
  );
  for (let start = 0; start < days; start += PERIOD) {
    const index = start / PERIOD;
    periods[index] ||= { farm: [], kitchen: [] };
    const span = Math.min(PERIOD, days - start);
    periods[index].farm.push(sum(plain.days.slice(start, start + PERIOD).map((entry) => entry.earned)) / span);
    periods[index].kitchen.push(sum(kitchen.slice(start, start + PERIOD)) / span);
  }
}
console.log(
  `Mediana (${farms} farm, ${days} dni): ${names.map((name) => `${name} ${median(found[name])}`).join(", ")}`,
);
if (withKitchen) {
  const range = (list) => `${Math.round(Math.min(...list))}–${Math.round(Math.max(...list))}`;
  console.log(
    withForest
      ? "Okres | Farma (zarobek na dzień, z samą kuchnią) | Las (przychód na dzień) | Udział Lasu | Runo na dzień | " +
          "Udział trufli w Lesie"
      : withLaundry
        ? "Okres | Farma (zarobek na dzień, z samą kuchnią) | Pralnia (zapłata na dzień) | Udział pralni | Kosze na dzień"
        : withPen
          ? "Okres | Farma (zarobek na dzień) | Zagroda (przychód na dzień) | Udział Zagrody | Poziom Zagrody"
          : "Okres | Farma (Dziupaki na dzień, bez kuchni) | Kuchnia (zysk na dzień) | Udział kuchni",
  );
  // Udział z jednym miejscem po przecinku (Las daje mało — całe procenty za mało mówią).
  const shares = (list) => `${Math.min(...list).toFixed(1)}–${Math.max(...list).toFixed(1)}`;
  periods.forEach((entry, index) => {
    const share = entry.kitchen.map((value, farm) => (100 * value) / Math.max(1, entry.farm[farm]));
    const extra = withForest
      ? ` | ${shares(entry.level)} | ${range(entry.truffles)}%`
      : withPen || withLaundry
        ? ` | ${range(entry.level)}`
        : "";
    console.log(
      `dni ${index * PERIOD + 1}–${Math.min(days, (index + 1) * PERIOD)} | ${range(entry.farm)} | ` +
        `${range(entry.kitchen)} | ${withForest ? shares(share) : range(share)}%${extra}`,
    );
  });
}
