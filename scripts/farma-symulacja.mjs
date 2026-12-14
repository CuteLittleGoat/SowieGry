// Sowia Farma — strojenie ekonomii graczem-symulatorem (Analiza 8, rozdz. 14). Uruchamiane ręcznie, nie w CI:
//   node scripts/farma-symulacja.mjs [dni = 120] [liczba farm = 8] [kuchnia]
// Dla każdej farmy (inne ziarno — inna pogoda i ceny) symulator (SowiaFarma/sim/bot.js) gra „rozsądnie” dzień po dniu.
// Wynik: dzień każdego kamienia milowego (lepsza konewka, naprawa szklarni, telewizor, płot, pole 6 × 4, pełne pole
// 10 × 8), mediana z farm, Dziupaki na końcu, liczba gatunków i dni z prezentem „bez pułapki” (powinno być 0).
// Cele z rozdz. 13.7: szklarnia 6.–9., konewka 8.–12., telewizor 10.–15., pełne pole 60.–80. dnia.
// Trzeci argument `kuchnia` (etap 4, KU5 — Analiza 10 rozdz. 9): symulator gotuje (dania z zamówień, do 25% plonów
// dnia w daniach, przepisy ze sklepów) i każda farma gra drugi raz bez kuchni. Na końcu tabela okresów po 56 dni:
// zarobek farmy na dzień (bez kuchni), zysk kuchni na dzień (sprzedaż dań i zamówienia na dania minus wartość
// składników na targu i zakup przepisów) i jego udział — cel z Analizy 10: ok. +5–7%.
import { simulate } from "../SowiaFarma/sim/bot.js";
import { defaultState } from "../SowiaFarma/state.js";

const days = Number(process.argv[2] || 120);
const farms = Number(process.argv[3] || 8);
const withKitchen = process.argv[4] === "kuchnia";
if (process.argv[4] && !withKitchen) throw new Error(`Nieznany tryb: ${process.argv[4]} (jest: kuchnia)`);
const PERIOD = 56;
const periods = [];
const names = ["szklarnia", "konewka", "tv", "plot", "pole24", "poleMax"];
const found = Object.fromEntries(names.map((name) => [name, []]));
const sum = (list) => list.reduce((total, value) => total + value, 0);
const median = (list) => {
  if (!list.length) return "—";
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

for (let farm = 1; farm <= farms; farm += 1) {
  const seed = `f-sym${String(farm).padStart(2, "0")}`;
  const started = Date.now();
  const result = simulate(defaultState(seed), days, { kitchen: withKitchen });
  for (const name of names) if (result.milestones[name] !== undefined) found[name].push(result.milestones[name]);
  console.log(
    `${seed}: ${names.map((name) => `${name} ${result.milestones[name] ?? "—"}`).join(", ")} · ` +
      `Dziupaki ${result.state.money} · gatunki ${result.state.stats.species.length} · ` +
      `prezenty „bez pułapki” ${result.stuckDays} · ${Date.now() - started} ms`,
  );
  if (!withKitchen) continue;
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
  console.log("Okres | Farma (Dziupaki na dzień, bez kuchni) | Kuchnia (zysk na dzień) | Udział kuchni");
  periods.forEach((entry, index) => {
    const share = entry.kitchen.map((value, farm) => (100 * value) / Math.max(1, entry.farm[farm]));
    console.log(
      `dni ${index * PERIOD + 1}–${Math.min(days, (index + 1) * PERIOD)} | ${range(entry.farm)} | ` +
        `${range(entry.kitchen)} | ${range(share)}%`,
    );
  });
}
