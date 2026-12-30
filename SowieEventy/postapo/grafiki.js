// Event „Ostatnia czysta skarpetka” — rysunki SVG do Dziupli (Analiza 20): Sowa Postapo, okno z pustkowiem, sceny rozmów,
// wielka pralka, obrazki zapasów i prania, pieczątka. Kontur jak w całym Sowim Świecie. Skrzynka i wanna są w event.js,
// a ubrania i skarpetki w ubrania.js, bo potrzebuje ich także Farma.
import { POSTAPO_BODY_SVG } from "../../shared/world/species.js";
import { SKRZYNKA_SVG, WANNA_SVG } from "./event.js";
import { UBRANIA, skarpetka } from "./ubrania.js";

const K = "#3b2f4a";
const C = Object.freeze({
  niebo: "#ffc27a",
  nieboJasne: "#ffe9b8",
  piasek: "#eac083",
  piasekCien: "#d3a263",
  skala: "#c77f4e",
  kurtka: "#5a4653",
  pioro: "#a97848",
  chusta: "#e0574a",
  zloto: "#ffe066",
  woda: "#8fd3ff",
});

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(POSTAPO_BODY_SVG);
const SKRZYNKA = wnetrze(SKRZYNKA_SVG);
const WANNA = wnetrze(WANNA_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Sowa Postapo (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/>
    <circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  // Mruży oczy przed piaskiem, jak na bohatera pustkowi przystało.
  grozna: `<g fill="#fff"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="48" cy="60" r="7.6" fill="${K}"/><circle cx="80" cy="60" r="7.6" fill="${K}"/><circle cx="50.6" cy="59" r="2.4" fill="#fff"/><circle cx="82.6" cy="59" r="2.4" fill="#fff"/>
    <path d="M32 57 A14 14 0 0 1 60 57 L60 57 Z M68 57 A14 14 0 0 1 96 57 Z" fill="${C.pioro}"/><path d="M32 52 L60 57 M96 52 L68 57" ${linia(3.6)}/>
    <g fill="none" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="48" cy="60" r="5.4" fill="${K}"/><circle cx="84" cy="60" r="5.4" fill="${K}"/><circle cx="50" cy="58" r="1.9" fill="#fff"/><circle cx="86" cy="58" r="1.9" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};
const REKAW = `fill="${C.kurtka}" ${linia(4)}`;
const PIORA = `fill="${C.pioro}" ${linia(4)}`;
const SZEW = `fill="none" stroke="#8a7080" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 4"`;
const LEWE = `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${REKAW}/><path d="M22 93 Q29 89 32 81" ${SZEW}/>`;
const PRAWE_GORA = `<path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${PIORA}/>`;
const SKRZYDLA = {
  // Lewe skrzydło w rękawie, prawe bez rękawa — rękaw zginął w praniu.
  dol: `${LEWE}<path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${PIORA}/>`,
  gest: `${LEWE}${PRAWE_GORA}`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z" ${REKAW}/><path d="M27 80 Q17 77 12 67" ${SZEW}/>${PRAWE_GORA}`,
};
const STOPA = (x) =>
  `<path d="M${x} 121 Q${x - 1} 113 ${x + 8} 111 Q${x + 17} 113 ${x + 16} 121 Q${x + 13} 124 ${x + 11} 121 Q${x + 8} 124 ${x + 5} 121 Q${x + 2} 124 ${x} 121 Z" fill="${C.zloto}" ${linia(3.5)}/>`;
// Rękaw na nodze: prawa stopa w długiej skarpecie z guzikiem, wyciągnięta w bok.
const NOGA = `<path d="M124 78 l1 -8 M132 78 l5 -7 M138 84 l7 -4" stroke="#f59e3b" stroke-width="5" stroke-linecap="round"/><path d="M62 104 L108 92 Q112 78 124 76 Q140 76 141 92 Q140 108 124 111 L76 122 Z" ${REKAW}/><path d="M92 107 L118 100" ${SZEW}/><circle cx="127" cy="91" r="4.6" fill="${C.zloto}" ${linia(2.2)}/>`;

/** Sowa Postapo; mina: zwykla, grozna, zdziwiona, zadowolona; skrzydła: dol, gest, gora; `noga` — z rękawem na nodze. */
const sowaPostapo = (mina = "zwykla", skrzydla = "dol", noga = false) =>
  `${STOPA(42).replace(C.zloto, "#f59e3b")}${noga ? NOGA : STOPA(70).replace(C.zloto, "#f59e3b")}${TULOW}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// ---------- Rzeczy ----------

const iskra = (x, y, r, kolor = "#ffffff") =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;
const iskry = (lista, kolor) => lista.map(([x, y, r]) => iskra(x, y, r, kolor)).join("");
const banki = (lista) =>
  lista
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity=".85" ${linia(2)}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="${C.woda}"/>`,
    )
    .join("");
const ubranie = (id) => UBRANIA.find((entry) => entry.id === id).rysunek;
const naKlamerce = (rysunek, x, y, skala, obrot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})">${rysunek}</g>`;

// Wielka pralka 120 × 132 z pokrętłem na MAX; `kreci` — wir w bębnie.
const pralka = () =>
  `<rect x="6" y="6" width="108" height="120" rx="12" fill="#f4efe4" ${linia(4)}/><path d="M8 36 H112" ${linia(3)}/>
  <path d="M14 126 v7 M106 126 v7" ${linia(6)}/><rect x="16" y="14" width="34" height="14" rx="4" fill="#cfc8d6" ${linia(2.6)}/>
  <circle cx="92" cy="21" r="10" fill="${C.chusta}" ${linia(2.8)}/><path d="M92 21 L98.6 14.6" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>
  <text x="67" y="26" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="${C.chusta}">MAX</text>
  <circle cx="60" cy="80" r="37" fill="#cfc8d6" ${linia(3.6)}/><circle cx="60" cy="80" r="29" fill="${C.woda}" ${linia(3)}/>
  <g class="se-beben"><path d="M60 58 A22 22 0 1 1 40 88" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><path d="M62 70 A11 11 0 1 1 50 84" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(66 52) rotate(24) scale(.3)">${skarpetka("paski")}</g><g transform="translate(36 72) rotate(-30) scale(.3)">${skarpetka("kropki")}</g><g transform="translate(62 82) rotate(150) scale(.3)">${skarpetka("gwiazdki")}</g></g>
  <path d="M40 64 Q46 56 54 54" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;

// Kaktus 40 × 64 ze skarpetką na ramieniu.
const KAKTUS = `<path d="M15 64 V14 Q15 4 22 4 Q29 4 29 14 V28 Q36 28 36 20 Q36 14 40 14 Q46 14 46 22 Q46 38 29 38 V64 Z" fill="#6fae5c" ${linia(3.2)}/><path d="M22 14 V56 M22 22 l4 -3 M22 34 l-4 -3 M22 46 l4 -3" stroke="#4c9a5e" stroke-width="2.4" stroke-linecap="round"/><path d="M15 44 Q2 44 2 32 Q2 26 6 26 Q10 26 10 32 Q10 36 15 36 Z" fill="#6fae5c" ${linia(3.2)}/><g transform="translate(36 12) scale(.34)">${skarpetka("serduszka")}</g>`;

// Skalny stolik (mesa) i wydmy: tło 320 × 168; `czysto` — po praniu: błękitne niebo.
const pustkowie = (czysto = false) => {
  numer += 1;
  const id = `sePustkowie${numer}`;
  const [gora, dol] = czysto ? ["#8fd3ff", "#e8f7ff"] : [C.niebo, C.nieboJasne];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gora}"/><stop offset="1" stop-color="${dol}"/></linearGradient></defs>
    <rect width="320" height="168" fill="url(#${id})"/><circle cx="262" cy="36" r="19" fill="${czysto ? "#fff3a8" : "#fff6dc"}"/>
    <path d="M-6 122 L6 76 H52 L62 96 L74 122 Z M206 122 L218 88 H240 L246 72 H286 L300 122 Z" fill="${C.skala}" ${linia(3)}/><path d="M10 88 H50 M222 100 H290 M246 84 H286" stroke="#a5613a" stroke-width="3"/>
    <path d="M-6 126 Q60 104 130 122 T326 116 V172 H-6 Z" fill="${C.piasek}" ${linia(3)}/><path d="M20 140 Q60 130 104 140 M190 136 Q230 128 280 138 M120 158 Q170 148 220 158" fill="none" stroke="${C.piasekCien}" stroke-width="3" stroke-linecap="round"/>`;
};
// Drogowskaz „PRANIE” 60 × 56.
const ZNAK = `<path d="M28 56 V6" ${linia(6)}/><path d="M28 56 V6" stroke="#a5713f" stroke-width="2.4"/><path d="M4 10 H50 L60 19 L50 28 H4 Z" fill="#d9a066" ${linia(3)}/><text x="28" y="23.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="11.6" fill="${K}">PRANIE</text>`;
// Złożona kurtka z jednym rękawem 100 × 80.
const KURTKA = `<path d="M26 22 L4 34 L0 70 L18 72 L22 52 V78 H78 V40 L84 30 L76 22 Q50 34 26 22 Z" fill="${C.kurtka}" ${linia(3.4)}/><path d="M78 40 L73 36 L76 31 L72 27 L77 22" fill="none" ${linia(2.6)}/><path d="M50 30 V78" ${linia(2.6)}/><path d="M34 24 L50 44 L66 24" fill="#6f5866" ${linia(2.8)}/><path d="M8 62 H18 M28 70 H44 M56 70 H72" ${SZEW}/><circle cx="55" cy="54" r="2.2" fill="${C.zloto}"/><circle cx="55" cy="64" r="2.2" fill="${C.zloto}"/>`;
// Strzelba na skarpetki 110 × 54, leżąca na boku.
const STRZELBA = `<path d="M84 18 L102 14 Q112 14 111 24 Q112 34 102 34 L84 32 Z" fill="#ff9fb2" ${linia(3)}/><path d="M96 15 V34" stroke="#ffffff" stroke-width="3.6"/>
  <path d="M38 18 H64 Q76 17 86 6 V42 Q76 32 64 32 H38 Z" fill="#f0b45a" ${linia(3.2)}/><path d="M86 5 V43" ${linia(7)}/><path d="M86 6 V42" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>
  <path d="M44 16 V34 L30 36 Q16 40 8 50 Q0 46 1 36 Q14 18 44 16 Z" fill="#a8743f" ${linia(3.2)}/><path d="M36 35 q2 9 10 6 q4 -2 3 -8" fill="none" ${linia(3)}/>
  <path transform="translate(58 26)" d="M0 5 C-7 0 -6 -6 -2.6 -6 Q-.6 -6 0 -3.6 Q.6 -6 2.6 -6 C6 -6 7 0 0 5 Z" fill="${C.chusta}"/>`;

/** Okno Dziupli z gościem (100 × 100): pustkowie, lecące skarpetki i Sowa Postapo. */
export function oknoGoscia() {
  numer += 1;
  const id = `sePostapoOkno${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="#a5713f" ${linia(3)}/>
    <g clip-path="url(#${id})">${wstaw(pustkowie(), -46, 0, 0.62)}<g class="se-wiatr">${naKlamerce(skarpetka("paski"), 6, 18, 0.2, -30)}${naKlamerce(skarpetka("kropki"), 78, 26, 0.2, 24)}</g></g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#d9a066" stroke-width="3.4"/><circle cx="50" cy="50" r="41.8" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="#d9a066" ${linia(2.6)}/>
    ${wstaw(sowaPostapo("grozna"), 14, 18, 0.58)}`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

const SKARPETKI_W_LOCIE = [
  ["paski", 150, 14, 0.36, -30],
  ["kropki", 226, 8, 0.34, 40],
  ["gwiazdki", 286, 62, 0.32, 16],
  ["kratka", 186, 56, 0.28, 70],
  ["serduszka", 126, 74, 0.26, -60],
];
const lecace = () => SKARPETKI_W_LOCIE.map(([id, ...gdzie]) => naKlamerce(skarpetka(id), ...gdzie)).join("");
const WIATR = `<path d="M118 30 H176 q10 -2 6 -9 M196 48 H262 q12 2 8 10 M130 92 H190 q9 2 6 9" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`;

const SCENY = {
  pustkowie: () =>
    `${pustkowie()}${wstaw(KAKTUS, 178, 80, 1)}${wstaw(ZNAK, 236, 92, 1)}${wstaw(sowaPostapo("grozna"), 34, 28, 1)}`,
  pralka: () =>
    `${pustkowie()}${wstaw(pralka(), 182, 18, 1.04)}${wstaw(sowaPostapo("zdziwiona", "gest"), 26, 34, 0.96)}`,
  wichura: () =>
    `${pustkowie()}${WIATR}<g class="se-wiatr">${lecace()}</g>${naKlamerce(SKRZYNKA, 172, 74, 1.2, -14)}${naKlamerce(SKRZYNKA, 248, 26, 1, 18)}${naKlamerce(SKRZYNKA, 262, 92, 1.1, 8)}${wstaw(sowaPostapo("zdziwiona", "gora"), 16, 34, 0.96)}`,
  wanna: () =>
    `${pustkowie()}<ellipse cx="232" cy="152" rx="72" ry="8" fill="${C.piasekCien}"/>${wstaw(WANNA, 166, 36, 1.92)}${banki(
      [
        [180, 40, 7],
        [214, 22, 9],
        [250, 32, 6],
      ],
    )}${wstaw(sowaPostapo("zadowolona", "gest"), 26, 34, 0.96)}`,
  // Finał: skarpetki, rękaw, noga w rękawie i prezenty.
  skarpetki: () =>
    `${pustkowie(true)}<path d="M150 116 H292 L280 158 Q278 162 272 162 H170 Q164 162 162 158 Z" fill="#d9a066" ${linia(3.4)}/><path d="M156 130 H286 M160 144 H282" stroke="#a5713f" stroke-width="2.6"/>
    ${naKlamerce(skarpetka("paski"), 158, 62, 0.92, -16)}${naKlamerce(skarpetka("kropki"), 194, 48, 0.92, 4)}${naKlamerce(skarpetka("gwiazdki"), 232, 58, 0.88, 18)}${naKlamerce(skarpetka("kratka"), 148, 92, 0.66, 40)}${naKlamerce(skarpetka("serduszka"), 262, 88, 0.7, -30)}
    <path d="M144 116 H298" ${linia(8)}/><path d="M144 116 H298" stroke="#c98d5e" stroke-width="3.6" stroke-linecap="round"/>${wstaw(sowaPostapo("zdziwiona"), 20, 30, 0.98)}`,
  rekaw: () =>
    `${pustkowie(true)}<circle cx="228" cy="80" r="62" fill="#ffffff" opacity=".5"/>${wstaw(ubranie("rekaw"), 166, 20, 1.12)}${iskry(
      [
        [162, 34, 8],
        [296, 52, 7],
        [286, 24, 5],
      ],
    )}${wstaw(sowaPostapo("zdziwiona", "gora"), 22, 32, 0.98)}`,
  noga: () =>
    `${pustkowie(true)}${wstaw(KAKTUS, 268, 84, 0.94)}${iskry([
      [244, 84, 7],
      [250, 122, 5],
    ])}${wstaw(sowaPostapo("grozna", "gora", true), 74, 18, 1.08)}`,
  prezent: () =>
    `${pustkowie(true)}<path d="M158 156 H304 L296 138 H166 Z" fill="${C.chusta}" ${linia(3)}/>${wstaw(KURTKA, 172, 52, 1.14)}${wstaw(STRZELBA, 182, 16, 1)}${wstaw(sowaPostapo("zadowolona", "gest"), 26, 32, 0.96)}${iskry(
      [
        [164, 40, 6],
        [306, 78, 6],
        [298, 26, 5],
      ],
      "#ffffff",
    )}`,
};

/** Scena rozmowy: pustkowie, pralka, wichura, wanna, skarpetki, rekaw, noga, prezent. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.pustkowie)(), 320, 168);

/** Sowa Postapo (np. nagroda na liście). */
export const portret = (mina) => obrazek(sowaPostapo(mina));

// ---------- Lista zadań i pieczątka ----------

// Obrazki zapasów ze skrzynek (64 × 64).
const polka = (rysunek) => `${rysunek}<rect x="3" y="54" width="58" height="7" rx="2.6" fill="#d9a066" ${linia(2.6)}/>`;
const ZAPASY = {
  groszek: `<path d="M17 14 V50 Q32 57 47 50 V14" fill="#cfd6e6" ${linia(3)}/><ellipse cx="32" cy="14" rx="15" ry="5" fill="#e9eef5" ${linia(2.8)}/><path d="M17 23 Q32 30 47 23 V43 Q32 50 17 43 Z" fill="#6fae5c" ${linia(2.6)}/><g fill="#c8f29a" ${linia(1.8)}><circle cx="25" cy="36" r="4.4"/><circle cx="33" cy="39" r="4.4"/><circle cx="40.6" cy="34.6" r="4.4"/></g>`,
  papier: `<path d="M20 15 V48 H50 V18" fill="#ffffff" ${linia(3)}/><path d="M50 18 V52 L45 49 L40 52 L36 49" fill="#ffffff" ${linia(2.6)}/><ellipse cx="33" cy="16" rx="16" ry="7.4" fill="#ffffff" ${linia(3)}/><ellipse cx="33" cy="16" rx="6" ry="2.8" fill="#c98d5e" ${linia(2.2)}/><path d="M24 32 H44 M24 41 H44" stroke="#dcd3c4" stroke-width="2.4" stroke-dasharray="4 3"/>`,
  kalosz: `<path d="M18 8 H37 V32 Q39 36 48 38 Q58 41 56 52 H18 Z" fill="${C.chusta}" ${linia(3.2)}/><path d="M18 16 H37" stroke="#ffffff" stroke-width="4"/><path d="M18 48 H56.4" ${linia(3)}/><path d="M24 22 V40" stroke="#ff9d8f" stroke-width="3.4" stroke-linecap="round"/>`,
  ogorki: `<rect x="19" y="6" width="26" height="9" rx="3" fill="${C.chusta}" ${linia(2.8)}/><path d="M20 15 H44 Q50 18 50 25 V48 Q50 53 44 53 H20 Q14 53 14 48 V25 Q14 18 20 15 Z" fill="#dff3e4" ${linia(3)}/><g fill="#6fae5c" ${linia(2)}><rect x="19" y="24" width="8" height="24" rx="4"/><rect x="28.4" y="21" width="8" height="26" rx="4"/><rect x="37.6" y="25" width="8" height="23" rx="4"/></g><path d="M20 20 V28" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,
  radio: `<path d="M44 18 L54 4" ${linia(2.6)}/><circle cx="54.4" cy="4" r="2.6" fill="${C.zloto}" ${linia(1.8)}/><rect x="6" y="18" width="46" height="34" rx="6" fill="#7fb8a8" ${linia(3.2)}/><circle cx="21" cy="36" r="10" fill="#f4efe4" ${linia(2.6)}/><path d="M15 33 H27 M14 37 H28 M17 41 H25" stroke="${K}" stroke-width="1.7"/><rect x="35" y="25" width="13" height="7" rx="2" fill="${C.zloto}" ${linia(2)}/><circle cx="41.4" cy="42" r="4.4" fill="#f4efe4" ${linia(2.2)}/><path d="M52 40 H58 V31" fill="none" ${linia(3)}/><circle cx="58" cy="29.6" r="2.8" fill="${C.chusta}" ${linia(1.8)}/>`,
  mapa: `<path d="M8 14 L24 9 L40 15 L56 10 V46 L40 51 L24 45 L8 50 Z" fill="#f6e3b4" ${linia(3)}/><path d="M24 9 V45 M40 15 V51" stroke="#d3a263" stroke-width="2.2"/><path d="M13 24 Q20 34 28 27 T42 36" fill="none" stroke="${K}" stroke-width="2.2" stroke-dasharray="3.4 3.4" stroke-linecap="round"/><path d="M43 34 l8 8 M51 34 l-8 8" stroke="${C.chusta}" stroke-width="3.6" stroke-linecap="round"/>`,
};
// Wielkie pranie: sznurek, na którym przybywa ubrań.
const NA_SZNURKU = [
  ["koszula", 3, 14],
  ["szalik", 23, 14],
  ["kalesony", 43, 13],
  ["kombinezon", 3, 37],
  ["peleryna", 23, 37],
  ["rekaw", 43, 37],
];
const pranie = (udzial = 0) => {
  const ile = Math.round(Math.max(0, Math.min(1, udzial)) * NA_SZNURKU.length);
  return obrazek(
    `<rect x="2" y="2" width="60" height="60" rx="12" fill="#c8ecff" ${linia(2.6)}/><path d="M2 14 Q32 18 62 14 M2 37 Q32 41 62 37" fill="none" ${linia(2)}/>${NA_SZNURKU.map(
      ([id, x, y], index) =>
        index < ile
          ? wstaw(ubranie(id), x, y, 0.158)
          : `<path d="M${x + 9.4} ${y - 1} v6" stroke="#d9a066" stroke-width="3" stroke-linecap="round"/>`,
    ).join("")}`,
    64,
    64,
  );
};

/** Obrazek zadania (identyfikatory z event.js): zapasy ze skrzynek, a `pranie(udział 0–1)` — sznurek z ubraniami. */
export const DOWODY = Object.freeze({
  ...Object.fromEntries(Object.entries(ZAPASY).map(([id, rysunek]) => [id, obrazek(polka(rysunek), 64, 64)])),
  pranie,
});

/** Pieczątka jak z kartonu „Wszystko czyste”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 252 : 220;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><path d="M8 14 L30 11 L60 14 L${szerokosc - 50} 11 L${szerokosc - 9} 15 L${szerokosc - 8} 46 L${szerokosc - 40} 49 L70 46 L34 49 L9 46 Z" fill="#d9a066" ${linia(3.2)}/>
      <path d="M16 19 H${szerokosc - 16} M16 41 H${szerokosc - 16}" stroke="${C.chusta}" stroke-width="2.6" stroke-dasharray="7 4"/>
      <text x="${szerokosc / 2}" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="18" letter-spacing=".6" fill="${K}">WSZYSTKO CZYSTE${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    60,
  );
}
