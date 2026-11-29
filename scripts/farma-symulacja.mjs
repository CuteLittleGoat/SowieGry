// Sowia Farma — strojenie ekonomii graczem-symulatorem (Analiza 8, rozdz. 14). Uruchamiane ręcznie, nie w CI:
//   node scripts/farma-symulacja.mjs [dni = 120] [liczba farm = 8]
// Dla każdej farmy (inne ziarno — inna pogoda i ceny) symulator (SowiaFarma/sim/bot.js) gra „rozsądnie” dzień po dniu.
// Wynik: dzień każdego kamienia milowego (lepsza konewka, naprawa szklarni, telewizor, płot, pole 6 × 4, pełne pole
// 10 × 8), mediana z farm, Dziupaki na końcu, liczba gatunków i dni z prezentem „bez pułapki” (powinno być 0).
// Cele z rozdz. 13.7: szklarnia 6.–9., konewka 8.–12., telewizor 10.–15., pełne pole 60.–80. dnia.
import { simulate } from "../SowiaFarma/sim/bot.js";
import { defaultState } from "../SowiaFarma/state.js";

const days = Number(process.argv[2] || 120);
const farms = Number(process.argv[3] || 8);
const names = ["szklarnia", "konewka", "tv", "plot", "pole24", "poleMax"];
const found = Object.fromEntries(names.map((name) => [name, []]));
const median = (list) => {
  if (!list.length) return "—";
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

for (let farm = 1; farm <= farms; farm += 1) {
  const seed = `f-sym${String(farm).padStart(2, "0")}`;
  const started = Date.now();
  const result = simulate(defaultState(seed), days);
  for (const name of names) if (result.milestones[name] !== undefined) found[name].push(result.milestones[name]);
  console.log(
    `${seed}: ${names.map((name) => `${name} ${result.milestones[name] ?? "—"}`).join(", ")} · ` +
      `Dziupaki ${result.state.money} · gatunki ${result.state.stats.species.length} · ` +
      `prezenty „bez pułapki” ${result.stuckDays} · ${Date.now() - started} ms`,
  );
}
console.log(
  `Mediana (${farms} farm, ${days} dni): ${names.map((name) => `${name} ${median(found[name])}`).join(", ")}`,
);
