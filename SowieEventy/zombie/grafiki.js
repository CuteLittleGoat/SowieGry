// Event „Noc Żywych Warzyw” — rysunki SVG do Dziupli i do okna w namiocie: Sowa Zombie (z każdym etapem zdrowsza), Koza
// Kamerdyner, sceny rozmów z lekarzami, nocne pole, zarazki, przedmioty z badań, umowa i pieczątka. Kontur jak w całym
// Sowim Świecie. Koza Kamerdyner jest jedyną czarno-białą postacią. Warzywa są w warzywa.js, lekarze w lekarze.js, a znaczek
// w event.js.
import { zombieBody } from "../../shared/world/species.js";
import { portret as sowiedzmin } from "../sowiedzmin/grafiki.js";
import { S } from "../silnik/kamerdyner.js";
import { ZOMBIE } from "./event.js";
import { LEKARZE } from "./lekarze.js";
import { KAMERDYNER, WALIZKA, ZNACZEK, kropla } from "./lokator.js";
import { POLE } from "./obrona.js";
import { warzywo } from "./warzywa.js";

const K = "#3b2f4a";
const C = Object.freeze({
  plotno: "#fff8ea",
  plotnoCien: "#ecdcc0",
  mieta: "#9fe0cc",
  mietaCien: "#74c4ad",
  trawa: "#a6d68c",
  trawaCien: "#84bd70",
  noc: "#2f3566",
  nocJasna: "#454d8c",
  nocTrawa: "#4b7a68",
  nocTrawaCien: "#3d6658",
  ziemia: "#8a5f45",
  ziemiaCien: "#6d4835",
  ksiezyc: "#fff0b3",
  zloto: "#ffd23f",
  roz: "#ff9fb2",
  drewno: "#c98f55",
  drewnoCien: "#a5713c",
  slina: "#c8f0ff",
});

const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
// Rysunek na płótno Farmy: samodzielny plik SVG z wymiarami.
const plik = (tresc, bok = 128) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${bok} ${bok}" width="${bok}" height="${bok}">${tresc}</svg>`;
const napis = (tekst, x, y, rozmiar, kolor = K, kat = 0) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${rozmiar}" fill="${kolor}"${kat ? ` transform="rotate(${kat} ${x} ${y})"` : ""}>${tekst}</text>`;

// ---------- Sowa Zombie (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

// Od najbardziej niewyspanej do zdrowej: pióra, uszy, twarz.
const ZDROWIE = Object.freeze([
  Object.freeze({ piora: "#a3c48b", uszy: "#84a86e", twarz: "#eef6dc" }),
  Object.freeze({ piora: "#afb47c", uszy: "#8e965f", twarz: "#f3f0d6" }),
  Object.freeze({ piora: "#b79e69", uszy: "#957f4e", twarz: "#f9ecd1" }),
  Object.freeze({ piora: "#bd8a58", uszy: "#9a6a3f", twarz: "#ffe8cb" }),
]);
const REKAW = `fill="#7fa9c9" ${linia(4)}`;
const SKRZYDLA = {
  // Lunatyczka: oba skrzydła wyciągnięte przed siebie.
  przed: `<path d="M33 74 C24 72 10 76 3 85 C6 94 20 97 34 92 Z M95 74 C104 72 118 76 125 85 C122 94 108 97 94 92 Z" ${REKAW}/>`,
  dol: `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${REKAW}/>`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${REKAW}/>`,
};
const oczySowy = (mina, powieka) => {
  if (mina === "zadowolona")
    return `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const oko = (x) =>
    `<circle cx="${x}" cy="57" r="14" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="${x + 1}" cy="${mina === "zdziwiona" ? 56 : 60}" r="${mina === "zdziwiona" ? 6 : 7}" fill="${K}"/><circle cx="${x + 3.4}" cy="${mina === "zdziwiona" ? 53.6 : 58}" r="2.4" fill="#fff"/>`;
  // Zaspana: ciężkie powieki, lewa niżej.
  const powieki =
    mina === "zaspana"
      ? `<path d="M31.4 58 A14.6 14.6 0 0 1 60.6 58 Z" fill="${powieka}" ${linia(3.4)}/><path d="M67.4 55 A14.6 14.6 0 0 1 96.6 55 Z" fill="${powieka}" ${linia(3.4)}/>`
      : "";
  return `${oko(46)}${oko(82)}${powieki}`;
};

/** Sowa Zombie: `zdrowie` 0–3, mina: zaspana, zwykla, zdziwiona, zadowolona; skrzydła: przed, dol, gora. */
const sowa = (zdrowie = 0, mina = "zaspana", skrzydla = "przed") => {
  const kolory = ZDROWIE[Math.min(ZDROWIE.length - 1, Math.max(0, zdrowie))];
  const stopa = (x) =>
    `<path d="M${x} 121 Q${x - 1} 113 ${x + 8} 111 Q${x + 17} 113 ${x + 16} 121 Q${x + 13} 124 ${x + 11} 121 Q${x + 8} 124 ${x + 5} 121 Q${x + 2} 124 ${x} 121 Z" fill="#f0a94a" ${linia(3.5)}/>`;
  return `${stopa(42)}${stopa(70)}${wnetrze(zombieBody(kolory))}${SKRZYDLA[skrzydla]}${oczySowy(mina, kolory.piora)}`;
};

// Ile zadań zrobionych → jak bardzo Sowa Zombie jest zielona (zdrowieje naprawdę dopiero po ostatnim).
const zdrowieDla = (sprawa = {}) =>
  sprawa.komplet || sprawa.final ? 3 : sprawa.ile >= 6 ? 2 : sprawa.ile >= 3 ? 1 : 0;
/** Stan gościa w oknie Dziupli: rysuje się od nowa, gdy się zmieni. */
export const stanOkna = (sprawa) => zdrowieDla(sprawa);
/** Sowa Zombie przy namiocie na Farmie. */
export const przyNamiocie = (sprawa) => {
  const zdrowie = zdrowieDla(sprawa);
  return plik(sowa(zdrowie, zdrowie === 3 ? "zadowolona" : "zaspana", zdrowie === 3 ? "gora" : "przed"));
};

// ---------- Koza Kamerdyner — jedyna czarno-biała ----------

// Pozy i samodzielny obrazek na Farmę są w lokator.js.
export { kamerdyner } from "./lokator.js";

// ---------- Tła ----------

const ksiezyc = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ksiezyc}" ${linia(2.6)}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#f2dd95"/><circle cx="${x + r * 0.34}" cy="${y + r * 0.34}" r="${r * 0.14}" fill="#f2dd95"/>`;
const gwiazdy = (lista) =>
  `<g fill="#fff6d8">${lista.map(([x, y, r = 1.6]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
// Znak przychodni: serduszko z plastrem (środek w 0, 0).
export const ZNAK = `<path d="M0 12 C-18 0 -12 -14 -3 -10 Q-1 -9 0 -6 Q1 -9 3 -10 C12 -14 18 0 0 12 Z" fill="#ff7f98" ${linia(2.6)}/><g transform="rotate(-24)"><rect x="-10" y="-3.6" width="20" height="7.2" rx="3.6" fill="#ffe0c2" ${linia(2)}/><path d="M-3 -3.4 V3.4 M3 -3.4 V3.4" stroke="#d99f78" stroke-width="1.4"/></g>`;
const nosze = (x, y, kto, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0 H34" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M-34 0 H34" stroke="${C.drewno}" stroke-width="3" stroke-linecap="round"/>${wstaw(warzywo(kto, "spi"), -23, -44, 0.72)}<path d="M-25 -14 Q0 -21 25 -14 V2 H-25 Z" fill="${C.roz}" ${linia(2.6)}/><path d="M-9 -17.6 V2 M8 -17.6 V2" stroke="#ffd3dc" stroke-width="3.4"/></g>`;

// Wnętrze namiotu: płótno w paski, maszt, lampa i deski.
const namiot = (noc = false) => `<rect width="320" height="168" fill="${noc ? "#c9bfe0" : C.plotno}"/>
  <path d="${[0, 80, 160, 240].map((x) => `M160 -30 L${x} 138 H${x + 40} Z`).join(" ")}" fill="${noc ? "#b3a6d4" : C.mieta}" opacity=".55"/>
  <rect y="138" width="320" height="30" fill="${C.drewno}" ${linia(3)}/><path d="M0 153 H320 M96 138 V153 M214 138 V153 M48 153 V168 M268 153 V168" stroke="${C.drewnoCien}" stroke-width="2.4"/>
  <path d="M0 14 Q80 34 160 14 T320 14" fill="none" stroke="${K}" stroke-width="2.4"/>${[34, 92, 226, 288]
    .map(
      (x, index) =>
        `<path d="M${x - 9} ${20 + (index % 2) * 4} h18 l-9 15 Z" fill="${[C.roz, C.zloto, "#8fd3ff", C.roz][index]}" ${linia(2.2)}/>`,
    )
    .join("")}`;
const blask = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ksiezyc}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="${C.ksiezyc}" opacity=".45"/>`;
const plotek = (y, kolor) =>
  `<path d="M0 ${y} H320 M0 ${y + 10} H320" stroke="${K}" stroke-width="6"/><path d="M0 ${y} H320 M0 ${y + 10} H320" stroke="${kolor}" stroke-width="2.6"/>${[18, 62, 106, 150, 194, 238, 282, 316].map((x) => `<path d="M${x - 5} ${y + 18} V${y - 7} l5 -6 l5 6 V${y + 18} Z" fill="${kolor}" ${linia(2.4)}/>`).join("")}`;
// Nocne pole (320 × 168) do rozmów.
const nocnePole = () => `<rect width="320" height="168" fill="${C.noc}"/>${ksiezyc(270, 30, 16)}${gwiazdy([
  [30, 20],
  [86, 34, 2],
  [140, 14],
  [204, 26, 2],
  [236, 12],
])}<path d="M0 74 Q90 54 180 70 T320 62 V168 H0 Z" fill="${C.nocTrawa}" ${linia(3)}/>${plotek(72, "#8f7fb0")}
  ${[112, 140, 166].map((y) => `<path d="M-6 ${y} Q80 ${y - 8} 160 ${y} T326 ${y - 3}" fill="none" stroke="${C.ziemiaCien}" stroke-width="15"/><path d="M-6 ${y - 2} Q80 ${y - 10} 160 ${y - 2} T326 ${y - 5}" fill="none" stroke="${C.ziemia}" stroke-width="8"/>`).join("")}`;

// Namiot z zewnątrz (środek dołu w 0, 0; ok. 150 × 118) — scena dzienna i mapa Farmy.
const NAMIOT = `<path d="M0 -112 V-128" ${linia(4)}/><path d="M0 -127 L26 -119 L0 -110 Z" fill="${C.roz}" ${linia(2.6)}/>
  <path d="M0 -114 C-10 -78 -46 -60 -74 -56 L-68 0 H68 L74 -56 C46 -60 10 -78 0 -114 Z" fill="${C.plotno}" ${linia(4)}/>
  <path d="M0 -114 C-8 -78 -28 -62 -44 -59 L-41 0 H-20 L-17 -60 C-10 -70 -2 -88 0 -114 Z M0 -114 C8 -78 28 -62 44 -59 L41 0 H20 L17 -60 C10 -70 2 -88 0 -114 Z" fill="${C.mieta}"/>
  <path d="M0 -52 C-6 -34 -14 -16 -20 0 H20 C14 -16 6 -34 0 -52 Z" fill="#5b5480" ${linia(3.4)}/><path d="M0 -52 C-9 -36 -18 -18 -30 0 H-19 C-13 -16 -6 -34 0 -52 Z M0 -52 C9 -36 18 -18 30 0 H19 C13 -16 6 -34 0 -52 Z" fill="${C.plotnoCien}" ${linia(3)}/>
  <path d="M-74 -56 Q-62 -44 -50 -56 Q-38 -44 -26 -57 Q-13 -46 0 -58 Q13 -46 26 -57 Q38 -44 50 -56 Q62 -44 74 -56" fill="${C.plotno}" ${linia(3.4)}/><g transform="translate(0 -78) scale(1.06)">${ZNAK}</g>`;
/** Namiot „Anty-Bul” na mapę Farmy. */
export const NAMIOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -134 160 140" width="160" height="140">${NAMIOT}</svg>`;
const dzien = (
  dodatek = "",
) => `<rect width="320" height="168" fill="#a8dcf0"/><g fill="#ffffff" opacity=".9"><ellipse cx="58" cy="28" rx="26" ry="9"/><ellipse cx="76" cy="22" rx="17" ry="9"/><ellipse cx="258" cy="38" rx="24" ry="8"/></g>
  <path d="M0 96 Q90 74 180 90 T320 84 V168 H0 Z" fill="${C.trawa}" ${linia(3)}/><path d="M0 146 Q90 134 180 146 T320 140 V168 H0 Z" fill="${C.trawaCien}"/>${wstaw(NAMIOT, 218, 148, 1.06)}${dodatek}`;

const wykrzyk = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="11" fill="${C.zloto}" ${linia(2.6)}/>${napis("!", x, y + 6, 16)}`;
const zzz = (x, y, kolor = "#ffffff") =>
  `${napis("z", x, y, 12, kolor, -8)}${napis("z", x + 10, y - 10, 16, kolor, 6)}${napis("Z", x + 23, y - 22, 21, kolor, -6)}`;

// ---------- Przedmioty z badań ----------

const listek = `<path d="M8 30 Q-1 18 10 12 Q14 1 24 6 Q34 1 38 12 Q49 18 40 30 Q34 42 24 42 Q14 42 8 30 Z" fill="#7bc86c" ${linia(2.8)}/><path d="M14 30 Q8 20 17 15 Q24 8 31 15 Q40 20 34 30 Q30 38 24 38 Q18 38 14 30 Z" fill="#b5ec98" ${linia(2.4)}/><path d="M24 17 V36 M17 23 Q22 25 24 31 M31 23 Q26 25 24 31" fill="none" stroke="#6fae5c" stroke-width="2.2" stroke-linecap="round"/>`;
/** Rzeczy z banku śliny (48 × 48), identyfikatory z fabula.js. */
export const PROBY = Object.freeze({
  cukierek: `<path d="M14 24 L2 15 V33 Z M34 24 L46 15 V33 Z" fill="#ff9fc0" ${linia(2.6)}/><circle cx="24" cy="24" r="12" fill="#ff6f98" ${linia(2.8)}/><path d="M17 17 Q24 24 17 31 M27 13 Q34 24 27 35" fill="none" stroke="#ffffff" stroke-width="3"/>`,
  salata: `${listek}${kropla(37, 13, 0.8)}`,
  szczotka: `<path d="M4 18 Q4 10 14 10 H34 Q44 10 44 18 V24 H4 Z" fill="${C.drewno}" ${linia(2.8)}/><path d="M7 24 V37 M13 24 V38 M19 24 V37 M25 24 V38 M31 24 V37 M37 24 V38 M42 24 V36" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/>`,
  dzwonek: `<path d="M6 34 C6 16 14 12 24 12 C34 12 42 16 42 34 Z" fill="${C.zloto}" ${linia(2.8)}/><rect x="3" y="33" width="42" height="7" rx="3" fill="#8a5a3b" ${linia(2.6)}/><path d="M24 12 V6" ${linia(4)}/><circle cx="24" cy="6" r="3.4" fill="#ffffff" ${linia(2.2)}/><path d="M14 28 Q15 20 21 18" fill="none" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/>`,
  rachunek: `<path d="M9 4 H39 V44 L34 40 L29 44 L24 40 L19 44 L14 40 L9 44 Z" fill="#ffffff" ${linia(2.8)}/><path d="M15 12 H33 M15 19 H28 M15 26 H33" stroke="#a9a3b8" stroke-width="2.6" stroke-linecap="round"/><path d="M26 26 L20 34 H26 L22 41" fill="none" stroke="${C.zloto}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`,
  znaczek: wstaw(ZNACZEK, 24, 24, 1.8, " rotate(-6)"),
  kalafior: `<ellipse cx="24" cy="38" rx="22" ry="6" fill="#dfe6f5" ${linia(2.6)}/>${wstaw(warzywo("kalafior", "zdrowe"), 6, -2, 0.58)}<path d="M8 38 Q24 44 40 38" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,
  skarpetka: `<path d="M16 4 H32 V24 C32 30 40 30 42 36 C43 43 36 45 28 42 C19 39 16 34 16 26 Z" fill="#8fd3ff" ${linia(2.8)}/><path d="M16 11 H32 M16 18 H32" stroke="#ffffff" stroke-width="3.4"/>${kropla(12, 36, 0.8)}${kropla(22, 45, 0.7)}`,
  krawat: `<path d="M18 5 H30 L28 13 H20 Z" fill="#a3324e" ${linia(2.6)}/><path d="M20 13 H28 L34 36 L24 45 L14 36 Z" fill="#c4526d" ${linia(2.8)}/><path d="M18 21 L30 28 M16 29 L29 37" stroke="#ffd3dc" stroke-width="3"/>`,
});

/** Słoik (100 × 124) napełniony w `ile` (0–1) płynem w kolorze `plyn`; `wSrodku` — rysunek nad płynem. */
function sloikTresc(ile = 0, { plyn = C.slina, wieczko = false, wSrodku = "" } = {}) {
  const gora = 114 - 78 * ile;
  return `<path d="M18 26 H82 Q94 34 94 48 V98 Q94 118 74 118 H26 Q6 118 6 98 V48 Q6 34 18 26 Z" fill="#eefaff" ${linia(4)}/>
    ${ile > 0 ? `<path d="M10 ${gora} Q30 ${gora - 5} 50 ${gora} T90 ${gora} V98 Q90 114 74 114 H26 Q10 114 10 98 Z" fill="${plyn}"/><g fill="#ffffff" opacity=".85"><circle cx="30" cy="${gora + 6}" r="4"/><circle cx="44" cy="${gora + 3}" r="3"/><circle cx="66" cy="${gora + 6}" r="4.6"/><circle cx="56" cy="${gora + 9}" r="2.4"/></g>` : ""}${wSrodku}
    <path d="M15 52 V88" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M18 26 H82 Q94 34 94 48 V98 Q94 118 74 118 H26 Q6 118 6 98 V48 Q6 34 18 26 Z" fill="none" ${linia(4)}/>
    <rect x="14" y="14" width="72" height="13" rx="5" fill="#eefaff" ${linia(4)}/>${wieczko ? `<rect x="10" y="4" width="80" height="18" rx="6" fill="${C.zloto}" ${linia(4)}/>` : ""}`;
}
export const sloikSliny = (ile) => obrazek(sloikTresc(ile), 100, 124);
const OBLOCZEK = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 8 C-32 4 -28 -10 -17 -8 C-14 -19 4 -20 8 -10 C20 -14 28 0 18 7 Q-2 14 -22 8 Z" fill="#d9ccf5" ${linia(2.8)}/>${napis("aaa", -2, 4, 11, "#7a6aa8")}</g>`;
/** Słoik z ziewnięciami: `ile` 0–3 obłoczków w środku. */
export const sloikZiewniec = (ile) =>
  obrazek(
    sloikTresc(0, {
      wieczko: ile >= 3,
      wSrodku: [OBLOCZEK(46, 98, 1), OBLOCZEK(56, 74, 1), OBLOCZEK(44, 50, 1)].slice(0, ile).join(""),
    }),
    100,
    124,
  );

// Zarazek (48 × 48): kolor, falisty brzeg, buźka; `muszka` — ten szukany, czarno-biały i dobrze wychowany.
const zarazekTresc = (kolor, cien, { oczy = 6, muszka = false, dodatek = "" } = {}) =>
  `<path d="M24 3 Q30 7 36 6 Q38 13 44 17 Q41 24 44 31 Q38 34 36 41 Q29 40 24 45 Q19 40 12 41 Q10 34 4 31 Q7 24 4 17 Q10 13 12 6 Q18 7 24 3 Z" fill="${kolor}" ${linia(2.8)}/><path d="M36 14 Q40 24 35 33" fill="none" stroke="${cien}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="${24 - oczy}" cy="21" r="3.4" fill="${K}"/><circle cx="${24 + oczy}" cy="21" r="3.4" fill="${K}"/><circle cx="${25.2 - oczy}" cy="19.8" r="1.2" fill="#ffffff"/><circle cx="${25.2 + oczy}" cy="19.8" r="1.2" fill="#ffffff"/>${muszka ? `<path d="M24 35 L15 30 V40 Z M24 35 L33 30 V40 Z" fill="${S.noc}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="35" r="2.4" fill="${S.papier}" stroke="${K}" stroke-width="1.6"/><path d="M21 26.4 Q24 28.6 27 26.4" fill="none" ${linia(2)}/>` : `<path d="M20 28 Q24 32.6 28 28" fill="none" ${linia(2.2)}/>`}${dodatek}`;
/** Zarazki z kropli rosy (identyfikatory z fabula.js; `muszka` — szukany). */
export const ZARAZKI = Object.freeze({
  jogurt: zarazekTresc("#ffd3e2", "#f2a9c4", {
    dodatek: `<ellipse cx="14.6" cy="27" rx="2.6" ry="1.6" fill="${C.roz}"/><ellipse cx="33.4" cy="27" rx="2.6" ry="1.6" fill="${C.roz}"/>`,
  }),
  drozdze: zarazekTresc("#ffe08a", "#e6b94a", {
    dodatek: `<circle cx="39" cy="8" r="6" fill="#ffe08a" ${linia(2.4)}/><circle cx="37.6" cy="7.4" r="1" fill="${K}"/><circle cx="41" cy="7.4" r="1" fill="${K}"/>`,
  }),
  kichawka: zarazekTresc("#a5e3b0", "#6fbf80", {
    dodatek: `<circle cx="24" cy="26" r="3" fill="#ff6f86" stroke="${K}" stroke-width="1.8"/>`,
  }),
  glon: zarazekTresc("#7fd0c0", "#4fa898", {
    dodatek: `<path d="M24 4 Q22 -2 26 -4" fill="none" ${linia(2.6)}/><circle cx="16" cy="21" r="5.4" fill="none" ${linia(1.8)}/><circle cx="32" cy="21" r="5.4" fill="none" ${linia(1.8)}/>`,
  }),
  katar: zarazekTresc("#c3e87a", "#93bd48", { oczy: 7 }),
  muszka: zarazekTresc(S.papier, S.jasny, { muszka: true }),
});

// Mikroskop dr Gałki (70 × 100).
const MIKROSKOP = `<path d="M8 96 H62 Q62 84 50 84 H20 Q8 84 8 96 Z" fill="#6b7fa8" ${linia(3)}/><path d="M46 84 C62 70 60 46 42 36" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M46 84 C62 70 60 46 42 36" fill="none" stroke="#8fa3c9" stroke-width="7" stroke-linecap="round"/><rect x="10" y="66" width="38" height="7" rx="3" fill="#cfdcf2" ${linia(2.8)}/><g transform="rotate(-24 34 34)"><rect x="25" y="8" width="18" height="44" rx="4" fill="#cfdcf2" ${linia(3)}/><rect x="28" y="0" width="12" height="11" rx="2.6" fill="#6b7fa8" ${linia(2.8)}/><rect x="28" y="50" width="12" height="9" rx="2" fill="#6b7fa8" ${linia(2.6)}/></g>`;
const KONEWKA = `<path d="M54 18 C66 4 82 14 74 32" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M54 18 C66 4 82 14 74 32" fill="none" stroke="#5cc8a8" stroke-width="4" stroke-linecap="round"/><path d="M26 34 L4 14 L-2 20 L24 52 Z" fill="#7fdcc0" ${linia(3)}/><path d="M-6 22 L8 8" ${linia(6)}/><path d="M22 20 H74 L70 64 H26 Z" fill="#7fdcc0" ${linia(3.4)}/><g transform="translate(48 43) scale(.9)">${ZNAK}</g>`;
/** Konewka z lekiem (kursor i rzut w oknie obrony). */
export const konewka = () => obrazek(wstaw(KONEWKA, 12, 6, 1), 100, 80);
/** Poduszka w locie (48 × 40). */
export const PODUSZKA_SVG = obrazek(
  `<path d="M6 8 Q24 13 42 8 Q38 20 42 33 Q24 28 6 33 Q10 20 6 8 Z" fill="#ffffff" ${linia(3)}/><path d="M12 13 Q14 20 12 27 M36 13 Q34 20 36 27" fill="none" stroke="#cfe0f5" stroke-width="3" stroke-linecap="round"/><path d="M20 17 q4 -4 8 0 M20 24 q4 3 8 0" fill="none" stroke="${C.roz}" stroke-width="2.4" stroke-linecap="round"/>`,
  48,
  40,
);
const BUTELKA = `<rect x="16" y="2" width="16" height="10" rx="3" fill="${C.drewno}" ${linia(2.6)}/><path d="M19 11 H29 V22 C41 26 44 34 44 44 C44 56 36 61 24 61 C12 61 4 56 4 44 C4 34 7 26 19 22 Z" fill="#eefaff" ${linia(3)}/><path d="M6 40 Q15 36 24 40 T42 40 C44 54 36 58.6 24 58.6 C12 58.6 4 54 6 40 Z" fill="#8fdc9a"/><circle cx="17" cy="47" r="2.6" fill="#ffffff" opacity=".8"/><circle cx="29" cy="51" r="3.2" fill="#ffffff" opacity=".8"/><circle cx="25" cy="43" r="1.8" fill="#ffffff" opacity=".8"/>`;
/** Lek na karcie w Sowich Fiolkach (64 × 64). */
export const LEK_SVG = obrazek(wstaw(BUTELKA, 8, 0, 1), 64, 64);

// Niekciej ziewa: zamknięte oczy i wielkie „aaa” nad kocem (`szeroko` 0–1).
const niekciejZiewa = (szeroko = 1) =>
  `${LEKARZE.niekciej}<g ${linia(2.6)}><circle cx="54.4" cy="63" r="7.6" fill="#cbbfd8" stroke="none"/><circle cx="73.6" cy="63" r="7.6" fill="#cbbfd8" stroke="none"/><path d="M48.4 62 Q54.4 67.6 60.4 62 M67.6 62 Q73.6 67.6 79.6 62" fill="none"/><ellipse cx="64" cy="${(74 + 5 * szeroko).toFixed(1)}" rx="${(4 + 7 * szeroko).toFixed(1)}" ry="${(3 + 10 * szeroko).toFixed(1)}" fill="#6d3b54"/></g>${szeroko > 0.5 ? `<ellipse cx="64" cy="${(76 + 10 * szeroko).toFixed(1)}" rx="6" ry="3.4" fill="${C.roz}"/>` : ""}`;
/** Niekciej w badaniu „ziewnięcie” i na polu: `szeroko` 0 — leży, 1 — ziewa najszerzej. */
export const niekciej = (szeroko = 0) => obrazek(szeroko ? niekciejZiewa(szeroko) : LEKARZE.niekciej);

const MEDAL = `<path d="M-10 -26 L-3 -4 M10 -26 L3 -4" stroke="${K}" stroke-width="10"/><path d="M-10 -26 L-3 -4" stroke="#ff7f98" stroke-width="5"/><path d="M10 -26 L3 -4" stroke="#8fd3ff" stroke-width="5"/><circle cy="8" r="14" fill="${C.zloto}" ${linia(3)}/>${napis("zZ", 0, 13, 13)}`;

// ---------- Okno w Dziupli ----------

let numer = 0;
/** Okno: Sowa Zombie w piżamie, z każdym etapem mniej zielona; za nią drepcze marchewka. */
export function oknoGoscia(sprawa) {
  numer += 1;
  const id = `seZombie${numer}`;
  const zdrowie = zdrowieDla(sprawa);
  const wyspana = zdrowie === 3;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="${wyspana ? "#a8dcf0" : C.nocJasna}"/>${wyspana ? `<circle cx="24" cy="24" r="10" fill="${C.zloto}" ${linia(2.4)}/>` : ksiezyc(24, 24, 9)}
      ${
        wyspana
          ? ""
          : gwiazdy([
              [46, 14, 1.4],
              [13, 48, 1.2],
              [84, 22, 1.4],
            ])
      }
      <path d="M4 78 Q28 64 52 74 T98 70 V100 H4 Z" fill="${wyspana ? C.trawa : C.nocTrawa}"/>
      ${wstaw(warzywo("marchewka", wyspana ? "zdrowe" : "zombie"), 66, 38, 0.44)}${wstaw(sowa(zdrowie, wyspana ? "zadowolona" : "zaspana", wyspana ? "gora" : "przed"), 12, 32, 0.5)}</g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#a8743f" stroke-width="8"/><circle cx="50" cy="50" r="48" fill="none" stroke="${K}" stroke-width="3"/>`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

const L = LEKARZE;
const biurko = (dodatek) =>
  `<rect x="206" y="112" width="110" height="10" rx="3" fill="${C.plotnoCien}" ${linia(3)}/><path d="M216 122 V150 M306 122 V150" ${linia(5)}/>${dodatek}`;
const cialo = (x, y, s) => wstaw(sowa(0, "zaspana", "przed"), x, y, s);

const SCENY = {
  // Sowa Zombie w progu Dziupli, z liściem na głowie.
  wizyta:
    () => `<rect width="320" height="168" fill="#f0c98e"/><g stroke="#e0b374" stroke-width="3"><path d="M0 42 H320 M0 84 H320 M0 126 H320"/></g>
    <rect y="138" width="320" height="30" fill="#c98a4f" ${linia(3)}/><path d="M98 138 V36 Q98 4 160 4 Q222 4 222 36 V138 Z" fill="${C.nocJasna}" ${linia(4)}/>${ksiezyc(196, 34, 11)}${gwiazdy(
      [
        [118, 36],
        [140, 18, 1.4],
        [210, 72, 1.4],
      ],
    )}${cialo(103, 32, 0.9)}${wstaw(warzywo("ziemniak", "zombie"), 246, 82, 0.9)}${wstaw(warzywo("groszek", "zombie"), 26, 92, 0.72)}${zzz(196, 66)}`,
  dyzur: () =>
    `${namiot()}${wstaw(L.bulolog, 34, 30, 0.96)}${cialo(182, 38, 0.86)}<g transform="translate(160 60) scale(1.2)">${ZNAK}</g>${kropla(292, 60)}`,
  sledztwo: () =>
    `${dzien()}${wstaw(wnetrze(sowiedzmin("zwykla")), 20, 34, 0.96)}<g transform="translate(150 96)"><circle r="24" fill="#ffffff" fill-opacity=".85" ${linia(4)}/><path d="M17 17 L34 36" ${linia(9)}/><path d="M17 17 L34 36" stroke="${C.drewno}" stroke-width="4" stroke-linecap="round"/>${wstaw(warzywo("groszek", "zdrowe"), -17, -21, 0.54)}${kropla(9, 8, 0.8)}</g>`,
  winna: () =>
    `${namiot()}${blask(160, 84, 70)}${wstaw(KAMERDYNER.winna, 98, 26, 0.98)}${wstaw(listek, 44, 100, 0.9)}${wstaw(warzywo("marchewka", "zombie"), 240, 84, 0.84)}${napis("po dwa!", 262, 62, 14, K, 8)}`,
  lozka: () =>
    `${nocnePole()}${[46, 122].map((x) => `<ellipse cx="${x}" cy="150" rx="32" ry="10" fill="${C.ziemia}" ${linia(3)}/><path d="M${x} 146 q-2 -10 -8 -12 M${x} 146 q2 -10 8 -12" fill="none" stroke="#7bc86c" stroke-width="4" stroke-linecap="round"/>`).join("")}${wstaw(warzywo("cebula", "zombie"), 14, 62, 0.8)}${wstaw(warzywo("marchewka", "zombie"), 92, 58, 0.86)}${wstaw(L.bulolog, 196, 36, 0.92)}`,
  noc: () =>
    `${nocnePole()}${wstaw(warzywo("marchewka", "zombie"), 24, 50, 0.76)}${wstaw(warzywo("cebula", "zombie"), 84, 72, 0.94)}${wstaw(warzywo("ziemniak", "zombie"), 12, 104, 0.9)}${wstaw(L.szponobul, 214, 32, 0.98)}<g transform="translate(160 82) rotate(-18)">${wnetrze(PODUSZKA_SVG)}</g>`,
  nosze: () =>
    `${namiot(true)}<path d="M20 60 V152 M84 60 V152" ${linia(6)}/><path d="M20 60 V152 M84 60 V152" stroke="${C.drewno}" stroke-width="2.6"/>${nosze(52, 88, "marchewka", 0.9)}${nosze(52, 136, "ziemniak", 0.9)}${nosze(142, 146, "cebula", 0.94)}${wstaw(L.bulolog, 196, 34, 0.92)}${zzz(80, 46, "#6b5ba8")}${zzz(166, 96, "#6b5ba8")}`,
  mikroskop: () =>
    `${namiot()}${wstaw(L.oczolog, 40, 32, 0.94)}${biurko(`${wstaw(MIKROSKOP, 228, 16, 1)}${wstaw(ZARAZKI.kichawka, 292, 86, 0.5)}`)}<circle cx="184" cy="62" r="21" fill="#dff6ff" ${linia(3)}/>${wstaw(ZARAZKI.muszka, 169, 47, 0.62)}<path d="M204 72 L222 62" ${linia(2.6)}/>`,
  // Zarazek i Koza Kamerdyner stoją obok siebie: ta sama muszka.
  podobny: () =>
    `${namiot()}${wstaw(ZARAZKI.muszka, 34, 44, 1.9)}${wstaw(KAMERDYNER.winna, 184, 28, 0.96)}${napis("?", 158, 96, 40)}`,
  dzien: () => dzien(wstaw(L.szponobul, 20, 30, 0.98)),
  slina: () =>
    `${namiot()}${wstaw(L.dzupolog, 28, 34, 0.94)}${wstaw(KAMERDYNER.stoi, 196, 28, 0.96)}${wstaw(sloikTresc(0), 150, 88, 0.42)}`,
  sloik: () =>
    `${namiot()}${blask(76, 92, 62)}${wstaw(sloikTresc(1, { wieczko: true }), 36, 32, 0.9)}${wstaw(KAMERDYNER.radosna, 170, 26, 0.98)}`,
  recepta: () =>
    `${namiot()}${wstaw(L.bulolog, 28, 32, 0.94)}<g transform="translate(228 78) rotate(4)"><path d="M-52 -58 H52 V48 L40 58 H-52 Z" fill="#ffffff" ${linia(3.4)}/>${napis("RECEPTA", 0, -38, 15)}${["ślina", "mięta", "kołysanka", "ślina"].map((tekst, index) => `${napis(tekst, 8, -16 + index * 17, 13, "#5b5470")}<circle cx="-36" cy="${-20 + index * 17}" r="4.4" fill="${["#c8f0ff", "#8fdc9a", "#d9ccf5", "#c8f0ff"][index]}" ${linia(2)}/>`).join("")}</g>`,
  // Marchewka wyleczona za mocno: tańczy.
  proba: () =>
    `${namiot()}${wstaw(L.piorkolog, 26, 38, 0.86)}${wstaw(L.oczolog, 206, 34, 0.92)}<g class="se-tanczy">${wstaw(warzywo("marchewka", "zdrowe"), 134, 72, 0.94)}</g>${napis("♪", 128, 66, 20, "#a3324e", -12)}${napis("♫", 200, 54, 24, "#6b5ba8", 10)}${napis("♪", 122, 120, 18, "#2f8f88", 8)}`,
  niekciej: () => `${namiot()}${blask(160, 96, 78)}${wstaw(L.niekciej, 84, 14, 1.18)}${zzz(228, 62, "#7a6aa8")}`,
  dynia: () =>
    `${nocnePole()}${wstaw(warzywo("dynia", "zombie"), 26, 28, 1.72)}${wstaw(L.niekciej, 198, 66, 0.78)}<g transform="translate(166 40) rotate(22)">${wnetrze(PODUSZKA_SVG)}</g>${napis("boing!", 186, 34, 15, "#fff6d8", 10)}`,
  odkrycie: () =>
    `${namiot(true)}${wstaw(L.oczolog, 10, 34, 0.9)}${wstaw(L.szponobul, 106, 32, 0.92)}${wstaw(niekciejZiewa(1), 206, 48, 0.84)}${wykrzyk(76, 30)}${wykrzyk(164, 26)}`,
  lekgotowy: () =>
    `${namiot()}${blask(206, 92, 66)}${wstaw(L.bulolog, 28, 32, 0.94)}${wstaw(BUTELKA, 172, 46, 1.42)}${OBLOCZEK(264, 60, 0.9)}${OBLOCZEK(278, 98, 0.7)}`,
  konewka: () =>
    `${nocnePole()}${cialo(12, 44, 0.86)}${wstaw(L.bulolog, 200, 36, 0.92)}${wstaw(KONEWKA, 124, 74, 0.92)}`,
  zdrowa: () =>
    `${dzien()}${wstaw(sowa(3, "zadowolona", "gora"), 20, 30, 0.98)}${wstaw(warzywo("marchewka", "zdrowe"), 142, 92, 0.86)}${wstaw(warzywo("groszek", "zdrowe"), 4, 116, 0.66)}${wstaw(warzywo("dynia", "zdrowe"), 252, 94, 0.98)}`,
  walizka: () => `${dzien()}${wstaw(KAMERDYNER.walizka, 34, 30, 0.98)}`,
  podpis: () =>
    `${namiot()}${wstaw(KAMERDYNER.znaczek, 184, 26, 0.98)}<g transform="translate(94 84) rotate(-4)"><rect x="-56" y="-62" width="112" height="124" rx="5" fill="#ffffff" ${linia(3.4)}/>${napis("UMOWA", 0, -42, 16)}${[-24, -12, 0, 12].map((y) => `<path d="M-42 ${y} H42" stroke="#c9c3d6" stroke-width="3" stroke-linecap="round"/>`).join("")}${wstaw(ZNACZEK, 32, 40, 1.1)}<path d="M-42 44 q8 -12 14 0 t14 0 t14 -2" fill="none" ${linia(2.4)}/></g>`,
  medal: () =>
    `${namiot()}${wstaw(L.bulolog, 22, 32, 0.94)}<g transform="translate(160 72) scale(1.3)">${MEDAL}</g>${wstaw(L.niekciej, 196, 44, 0.92)}`,
  // W chatce na Farmie: walizka przy drzewku, miotełka i dzwonek.
  dom: () => `<rect width="320" height="168" fill="#ffe7c2"/><g fill="#ffd9a3"><path d="M0 0 h40 v138 h-40 Z M80 0 h40 v138 h-40 Z M160 0 h40 v138 h-40 Z M240 0 h40 v138 h-40 Z"/></g><rect y="138" width="320" height="30" fill="${C.drewno}" ${linia(3)}/>
    <rect x="28" y="22" width="76" height="60" rx="6" fill="#a8dcf0" ${linia(4)}/><path d="M66 22 V82 M28 52 H104" ${linia(3.4)}/><path d="M30 80 Q48 66 66 74 T102 72 V80 Z" fill="${C.trawa}"/>
    ${wstaw(KAMERDYNER.radosna, 116, 26, 0.98)}${wstaw(WALIZKA, 74, 138, 1.05)}<g transform="translate(276 138)"><path d="M-18 0 L-14 -26 H14 L18 0 Z" fill="#d98a5b" ${linia(3)}/><path d="M0 -26 V-54" ${linia(6)}/><circle cx="-14" cy="-62" r="15" fill="#7bc86c" ${linia(3)}/><circle cx="14" cy="-60" r="16" fill="#8fd97c" ${linia(3)}/><circle cx="0" cy="-78" r="16" fill="#9be08a" ${linia(3)}/></g>`,
};

/** Scena rozmowy (320 × 168). */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.wizyta)(), 320, 168);

/** Portret do nagrody. */
export const portret = (mina) => obrazek(sowa(3, mina, "dol"));

// ---------- Zadania, umowa, pieczątka ----------

const zadanieObraz = {
  "noc-1": wstaw(wnetrze(PODUSZKA_SVG), 6, 8, 1.16),
  mikroskop: wstaw(MIKROSKOP, 9, 2, 0.62),
  "noc-2": wstaw(warzywo("cebula", "spi"), 3, 4, 0.9),
  slina: wstaw(sloikTresc(1, { wieczko: true }), 8, 2, 0.48),
  lek: wstaw(BUTELKA, 8, 0, 1),
  "noc-3": wstaw(warzywo("dynia", "spi"), 3, 5, 0.9),
  ziewniecie: OBLOCZEK(33, 34, 1.14),
  leczenie: wstaw(KONEWKA, 7, 5, 0.66),
};
/** Obrazki zadań na liście w Dziupli i w namiocie (64 × 64). */
export const DOWODY = Object.freeze(
  Object.fromEntries(ZOMBIE.wskazowki.map(({ id }) => [id, obrazek(zadanieObraz[id], 64, 64)])),
);

/** Koza Kamerdyner nad umową w finale; `gotowe` — już polizała znaczek. */
export const przyUmowie = (gotowe) => obrazek(gotowe ? KAMERDYNER.znaczek : KAMERDYNER.walizka);
export const znaczekUmowy = () => obrazek(wstaw(ZNACZEK, 16, 16, 1.2, " rotate(-8)"), 32, 32);

/** Pieczątka „Pole wyspane”, od drugiej edycji z liczbą („×2”). */
export const pieczatka = (ile = 1) => {
  const szerokosc = ile > 1 ? 262 : 232;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 34)"><rect x="8" y="14" width="${szerokosc - 16}" height="42" rx="10" fill="#4f9d86" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="19" width="${szerokosc - 26}" height="32" rx="7" fill="none" stroke="${C.zloto}" stroke-width="2" stroke-dasharray="5 4"/>
      ${wstaw(warzywo("marchewka", "spi"), 16, 12, 0.72)}<text x="${szerokosc / 2 + 24}" y="41" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="#ffffff">POLE WYSPANE${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    68,
  );
};

// ---------- Nocne pole do obrony (320 × 380, pole.js) ----------

/** Tło pola: noc, płot, z którego wychodzą zombiaki, ścieżki i pięć grządek; `swit` — jaśniej (po obronie). */
export function pole() {
  const { w, h, grzadki, grzadkaY } = POLE;
  const bruzdy = [88, 124, 160, 196, 232]
    .map(
      (y) =>
        `<path d="M-6 ${y} Q80 ${y - 9} 160 ${y} T${w + 6} ${y - 3}" fill="none" stroke="${C.nocTrawaCien}" stroke-width="9" opacity=".7"/>`,
    )
    .join("");
  const kepki = [
    [22, 108],
    [292, 142],
    [60, 178],
    [250, 214],
    [140, 104],
    [30, 246],
    [204, 172],
    [120, 252],
    [300, 262],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y} q-2 -8 -6 -10 M${x} ${y} V${y - 12} M${x} ${y} q2 -8 6 -10" fill="none" stroke="#6fa585" stroke-width="2.6" stroke-linecap="round"/>`,
    )
    .join("");
  return `<rect width="${w}" height="${h}" fill="${C.nocTrawa}"/><path d="M0 0 H${w} V40 Q240 30 160 40 T0 38 Z" fill="${C.noc}"/>${ksiezyc(286, 16, 11)}${gwiazdy(
    [
      [24, 12],
      [78, 20, 2],
      [132, 9],
      [196, 18, 2],
      [240, 8],
    ],
  )}${plotek(36, "#8f7fb0")}${bruzdy}${kepki}
    ${grzadki
      .map(
        (x) =>
          `<g transform="translate(${x} ${grzadkaY})"><ellipse cy="8" rx="28" ry="13" fill="${C.ziemiaCien}" ${linia(3)}/><ellipse cy="5" rx="25" ry="9.4" fill="${C.ziemia}"/><path d="M-15 4 q6 -4 12 0 M3 8 q6 -4 12 0" fill="none" stroke="${C.ziemiaCien}" stroke-width="2.4" stroke-linecap="round"/></g>`,
      )
      .join("")}`;
}
/** Sadzonka na wolnej grządce (40 × 40). */
export const SADZONKA = obrazek(
  `<path d="M20 36 V18" ${linia(4)}/><path d="M20 20 C8 20 4 12 5 5 C14 5 20 10 20 20 Z" fill="#7bc86c" ${linia(2.6)}/><path d="M20 20 C20 9 26 3 35 4 C36 13 30 20 20 20 Z" fill="#9be08a" ${linia(2.6)}/>`,
  40,
  40,
);
/** Śpioch na grządce: warzywo pod kocem (64 × 64). */
export const spioch = (rodzaj) =>
  obrazek(
    `${wstaw(warzywo(rodzaj, "spi"), 4, 0, 0.86)}<path d="M4 40 Q32 30 60 40 V60 H4 Z" fill="${C.roz}" ${linia(2.8)}/><path d="M20 35.6 V60 M40 35 V60" stroke="#ffd3dc" stroke-width="4"/>`,
    64,
    64,
  );
/** Postać na polu: warzywo w stanie `stan` (cebula z liczbą piżam) albo Sowa Zombie. */
export const naPolu = (rodzaj, stan, warstwa = 0) =>
  rodzaj === "sowa"
    ? `<g transform="translate(-4 -6) scale(.56)">${stan === "zdrowe" ? sowa(3, "zadowolona", "gora") : sowa(1)}</g>`
    : warzywo(rodzaj, stan, warstwa);
/** Sówka, która rzuca (rysunek ogólny: od tyłu widać tylko główkę i uszy; 64 × 48). */
export const SOWKA_RZUCA = obrazek(
  `<path d="M12 16 L4 2 Q14 4 22 10 Z M52 16 L60 2 Q50 4 42 10 Z" fill="#7a4e2e" ${linia(3)}/><path d="M32 6 C50 6 58 20 58 34 V48 H6 V34 C6 20 14 6 32 6 Z" fill="#9a6440" ${linia(3.2)}/><path d="M20 26 q4 4 8 0 M36 26 q4 4 8 0 M28 36 q4 4 8 0" fill="none" stroke="#7a4e2e" stroke-width="2.6" stroke-linecap="round"/>`,
  64,
  48,
);
/** Lek z konewki w locie (48 × 40). */
export const KROPLE_SVG = obrazek(
  `<g fill="#8fdc9a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"><path d="M14 4 Q22 14 14 20 Q6 14 14 4 Z M34 8 Q42 18 34 24 Q26 18 34 8 Z M22 20 Q31 31 22 37 Q13 31 22 20 Z"/></g><g fill="#ffffff"><circle cx="12" cy="13" r="1.8"/><circle cx="32" cy="17" r="1.8"/><circle cx="20" cy="29" r="2"/></g>`,
  48,
  40,
);
