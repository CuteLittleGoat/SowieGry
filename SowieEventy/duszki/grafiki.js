// Event „Pogotowie Duszkowe” — rysunki SVG do Dziupli: Sowa Duszkołap, okno z odkurzaczem, sceny rozmów, strych (tło do
// łapania), półka ze słoikami, słoik z duszkiem i pieczątka. Kontur jak w całym Sowim Świecie. Wszystko jest własne:
// naszywka Pogotowia to duszek w szlafmycy, a sprzęt to odkurzacz babci w kwiatki. Same duszki są w duchy.js, a słoik-znaczek
// w event.js, bo potrzebują ich także gry.
import { DUSZKOLAP_BODY_SVG, DUSZKOLAP_NASZYWKA, DUSZKOLAP_ODKURZACZ } from "../../shared/world/species.js";
import { BUURMISTRZ, DUCHY, serce } from "./duchy.js";
import { DUSZKI } from "./event.js";

const K = "#3b2f4a";
const C = Object.freeze({
  noc: "#2d2a55",
  nocJasna: "#453f78",
  deska: "#6b5590",
  deskaJasna: "#8068a6",
  belka: "#4b3d6e",
  ksiezyc: "#fff0b3",
  zloto: "#ffc933",
  rekaw: "#cfb070",
  szklo: "#d9f2ff",
  karton: "#c99a68",
  kartonCien: "#a5774a",
});

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(DUSZKOLAP_BODY_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Sowa Duszkołap (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/>
    <circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="50" cy="54" r="5.4" fill="${K}"/><circle cx="86" cy="54" r="5.4" fill="${K}"/>
    <circle cx="52" cy="52" r="1.9" fill="#fff"/><circle cx="88" cy="52" r="1.9" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};

const SKRZYDLO = `fill="${C.rekaw}" ${linia(4)}`;
const LEWE = `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${SKRZYDLO}/>`;
const PRAWE_GORA = `<path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${SKRZYDLO}/>`;
const SKRZYDLA = {
  dol: `${LEWE}<path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${SKRZYDLO}/>`,
  gest: `${LEWE}${PRAWE_GORA}`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z" ${SKRZYDLO}/>${PRAWE_GORA}`,
};

/** Sowa Duszkołap; mina: zwykla, zdziwiona, zadowolona; skrzydła: dol, gest, gora. */
const duszkolap = (mina = "zwykla", skrzydla = "dol") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z" fill="#f59e3b" ${linia(3.5)}/>
  <path d="M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="#f59e3b" ${linia(3.5)}/>
  ${TULOW}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// ---------- Strych ----------

const ksiezyc = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ksiezyc}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#f2dd95"/><circle cx="${x + r * 0.34}" cy="${y + r * 0.34}" r="${r * 0.14}" fill="#f2dd95"/>`;
const okragle = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#5f6bb0" ${linia(4)}/>${ksiezyc(x + r * 0.2, y - r * 0.1, r * 0.5)}<path d="M${x} ${y - r} V${y + r} M${x - r} ${y} H${x + r}" stroke="${K}" stroke-width="3.4"/>`;
const pajeczyna = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#a89cd4" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M0 0 H44 M0 0 V44 M0 0 L32 32 M0 0 L42 17 M0 0 L17 42 M15 0 Q13 6 14 6 Q11 11 11 11 Q6 14 6 14 Q3 14 0 15 M30 0 Q27 9 28 11.4 Q23 18 22 22 Q17 24 11.4 28 Q7 27 0 30"/></g>`;
const pudlo = (x, y, w, h, napis = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.karton}" ${linia(3)}/><path d="M${x + w * 0.4} ${y} V${y + h} M${x + w * 0.6} ${y} V${y + h}" stroke="#e0bd8e" stroke-width="2.4"/><path d="M${x} ${y + h * 0.3} H${x + w}" stroke="${C.kartonCien}" stroke-width="2.4"/>${
    napis
      ? `<text x="${x + w / 2}" y="${y + h * 0.74}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${Math.min(13, w / 4)}" fill="${K}">${napis}</text>`
      : ""
  }`;

// Zgaszona lampka nocna: klosz i smutna żarówka (środek góry w 0, 0).
const zgaszona = `<path d="M0 -40 V0" ${linia(3)}/><path d="M-24 26 Q-20 0 0 0 Q20 0 24 26 Z" fill="#8f7fb8" ${linia(3.4)}/><circle cx="0" cy="33" r="11" fill="#b9b4c8" ${linia(3)}/>
  <circle cx="-4" cy="32" r="1.7" fill="${K}"/><circle cx="4" cy="32" r="1.7" fill="${K}"/><path d="M-3.4 38.6 Q0 35.6 3.4 38.6" fill="none" ${linia(1.8)}/>`;

/** Tło strychu do łapania duszków (320 × 330, podłoga od y = 292). */
export const strych = () => `<rect width="320" height="330" fill="${C.noc}"/>
  <path d="M0 0 H320 V292 H0 Z" fill="#373268"/>
  <path d="M0 0 H320 L240 292 H80 Z" fill="none"/>
  <g stroke="${C.nocJasna}" stroke-width="3"><path d="M0 58 H320 M0 116 H320 M0 174 H320 M0 232 H320"/></g>
  <path d="M-6 130 L150 -10 H112 L-6 96 Z M326 130 L170 -10 H208 L326 96 Z" fill="${C.belka}" ${linia(3)}/><path d="M-4 92 H324 V108 H-4 Z" fill="${C.belka}" ${linia(3)}/>
  ${okragle(262, 48, 25)}${pajeczyna(0, 110, 0.9)}<g transform="translate(320 110) scale(-1 1)">${pajeczyna(0, 0, 0.7)}</g>
  <g transform="translate(160 108)">${`<path d="M0 0 V8" ${linia(3)}/><path d="M-16 24 Q-13 8 0 8 Q13 8 16 24 Z" fill="#8f7fb8" ${linia(3)}/><circle cx="0" cy="29" r="7" fill="#b9b4c8" ${linia(2.6)}/>`}</g>
  <rect y="292" width="320" height="38" fill="${C.deska}" ${linia(3)}/><path d="M0 311 H320 M70 292 V311 M190 292 V311 M130 311 V330 M250 311 V330" stroke="${C.belka}" stroke-width="2.6"/>
  <g opacity=".85">${pudlo(8, 250, 46, 42, "BOMBKI")}${pudlo(14, 216, 34, 34)}${pudlo(270, 246, 44, 46, "KABLE")}
  <path d="M232 292 V262 Q232 254 240 254 H254 Q262 254 262 262 V292 Z" fill="#a3324e" ${linia(3)}/><path d="M232 270 H262 M240 254 Q247 244 254 254" fill="none" ${linia(2.6)}/></g>`;

/** Trzy skrzynki z grządką, z których wygląda Buurak (rysowane przed duszkiem). */
export const skrzynki = () =>
  [58, 160, 262]
    .map((x, index) => {
      const y = index === 1 ? 258 : 246;
      return `<g transform="translate(${x} ${y})"><path d="M-34 -8 Q-22 -17 -12 -11 Q0 -20 12 -11 Q24 -17 34 -8 V4 H-34 Z" fill="#6b4a3a" ${linia(2.8)}/><rect x="-38" y="-4" width="76" height="38" rx="4" fill="${C.karton}" ${linia(3)}/><path d="M-38 9 H38 M-38 21 H38" stroke="${C.kartonCien}" stroke-width="2.6"/><path d="M-26 -4 V34 M26 -4 V34" stroke="${C.kartonCien}" stroke-width="5"/>
        <path d="M-24 -13 q-6 -10 2 -14 M-20 -13 q2 -9 8 -9 M20 -13 q-4 -10 3 -13" fill="none" stroke="#7cc46a" stroke-width="3.4" stroke-linecap="round"/></g>`;
    })
    .join("");

// ---------- Słoiki ----------

// Słoik 100 × 124: `duszek` — rysunek w środku (64 × 64) albo nic, `kolor` wieczka.
const slojTresc = (wSrodku = "", kolor = C.zloto) => `
  <path d="M18 26 H82 Q94 34 94 48 V98 Q94 118 74 118 H26 Q6 118 6 98 V48 Q6 34 18 26 Z" fill="${C.szklo}" ${linia(4)}/>
  ${wSrodku ? `<ellipse cx="50" cy="106" rx="34" ry="8" fill="#ffb3c6" stroke="${K}" stroke-width="2.4"/><g class="se-duch-postac">${wstaw(wSrodku, 13, 33, 1.16)}</g>` : ""}
  <path d="M15 52 V88" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M85 60 V76" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>
  <rect x="12" y="8" width="76" height="20" rx="6" fill="${kolor}" ${linia(4)}/><circle cx="36" cy="18" r="2.6" fill="${K}"/><circle cx="50" cy="18" r="2.6" fill="${K}"/><circle cx="64" cy="18" r="2.6" fill="${K}"/>`;

const WIECZKA = ["#ffc933", "#8fd3ff", "#c9a6f2", "#ff9fb2", "#9be08a", "#ffb35c", "#e8604a", "#ff7f98"];
const KOLEJNOSC = DUSZKI.wskazowki.filter(({ typ }) => typ === "lowy");
const wieczko = (duszek) => WIECZKA[KOLEJNOSC.findIndex((entry) => entry.duszek === duszek)] || C.zloto;

/** Duszek w słoiku z kocykiem. */
export const sloik = (duszek) => obrazek(slojTresc(DUCHY[duszek], wieczko(duszek)), 100, 124);

/** Półka nad listą zadań: osiem słoików; złapane duszki świecą w środku, wytropione wyglądają zza półki. */
export function nadLista({ sprawa }) {
  const zlapane = new Set(sprawa.znalezione.map(({ id }) => id));
  const miejsca = KOLEJNOSC.map(({ id, duszek }, index) => {
    const x = 11 + (index % 4) * 76;
    const y = index < 4 ? 8 : 78;
    if (zlapane.has(id))
      return `<circle cx="${x + 35}" cy="${y + 26}" r="33" fill="${C.ksiezyc}" opacity=".28"/>${wstaw(slojTresc(DUCHY[duszek], wieczko(duszek)), x + 12, y, 0.46)}`;
    // Wytropiony: siedzi na strychu obok pustego słoika.
    return zlapane.has(duszek)
      ? `<g opacity=".55">${wstaw(slojTresc("", "#8f7fb8"), x + 25, y, 0.46)}</g>${wstaw(DUCHY[duszek], x - 2, y + 18, 0.6)}`
      : `<g opacity=".45">${wstaw(slojTresc("", "#8f7fb8"), x + 12, y, 0.46)}</g>`;
  }).join("");
  const polka = (y) => `<rect x="4" y="${y}" width="312" height="8" rx="3" fill="${C.deskaJasna}" ${linia(2.6)}/>`;
  return `<div class="se-polka">${obrazek(`<rect width="320" height="152" fill="${C.noc}"/>${pajeczyna(0, 0, 0.6)}${polka(65)}${polka(135)}${miejsca}`, 320, 152)}</div>`;
}

// ---------- Okno w Dziupli ----------

/** Nocne okno: Sowa Duszkołap z rurą, a zza niej wygląda duszek. */
export function oknoGoscia() {
  numer += 1;
  const id = `seDuszki${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="#4b4a8f"/>${ksiezyc(24, 24, 9)}
      <g fill="#ffffff"><circle cx="46" cy="14" r="1.4"/><circle cx="13" cy="48" r="1.2"/><circle cx="86" cy="54" r="1.4"/><circle cx="60" cy="22" r="1"/></g>
      <path d="M4 84 Q28 70 52 80 T98 76 V100 H4 Z" fill="#39356e"/>
      <g opacity=".95">${wstaw(DUCHY.buziak, 64, 12, 0.42)}</g>${wstaw(duszkolap("zwykla", "gest"), 17, 32, 0.5)}</g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#a8743f" stroke-width="8"/><circle cx="50" cy="50" r="48" fill="none" stroke="${K}" stroke-width="3"/>`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

const poddasze = (jasno = false) => `<rect width="320" height="168" fill="${jasno ? "#6a5fa8" : "#373268"}"/>
  <g stroke="${jasno ? "#7f73bd" : C.nocJasna}" stroke-width="3"><path d="M0 36 H320 M0 72 H320 M0 108 H320"/></g>
  <path d="M-6 92 L96 -8 H66 L-6 62 Z M326 92 L224 -8 H254 L326 62 Z" fill="${C.belka}" ${linia(3)}/>
  <rect y="138" width="320" height="30" fill="${jasno ? C.deskaJasna : C.deska}" ${linia(3)}/><path d="M0 153 H320 M84 138 V153 M210 138 V153" stroke="${C.belka}" stroke-width="2.4"/>`;
const blask = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ksiezyc}" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="${C.ksiezyc}" opacity=".26"/>`;
// Odkurzacz z rurą i ssawką (stoi na kółkach), 90 × 96.
const odkurzacz = `<path d="M24 40 C-2 30 -6 66 14 82 H4" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M24 40 C-2 30 -6 66 14 82 H4" fill="none" stroke="#aeb9cc" stroke-width="6.4" stroke-linecap="round"/><path d="M24 40 C-2 30 -6 66 14 82 H4" fill="none" stroke="#7d8aa3" stroke-width="6.4" stroke-dasharray="2.4 4.6"/>
  <path d="M8 74 L-14 80 L-16 90 H8 Z" fill="#e8604a" ${linia(3)}/>${wstaw(DUSZKOLAP_ODKURZACZ, -76, 2, 1.12)}<circle cx="36" cy="88" r="8" fill="#5b5470" ${linia(3)}/><circle cx="58" cy="88" r="8" fill="#5b5470" ${linia(3)}/>`;

const SCENY = {
  // W progu: duszkołap, odkurzacz i walizka z naszywką.
  drzwi:
    () => `<rect width="320" height="168" fill="#f0c98e"/><g stroke="#e0b374" stroke-width="3"><path d="M0 42 H320 M0 84 H320 M0 126 H320"/></g>
    <rect y="138" width="320" height="30" fill="#c98a4f" ${linia(3)}/><path d="M98 138 V36 Q98 4 160 4 Q222 4 222 36 V138 Z" fill="#4b4a8f" ${linia(4)}/>${ksiezyc(196, 34, 11)}
    <g fill="#ffffff"><circle cx="118" cy="36" r="1.8"/><circle cx="140" cy="18" r="1.4"/><circle cx="210" cy="72" r="1.4"/></g>
    ${wstaw(duszkolap("zwykla", "gest"), 103, 30, 0.92)}${wstaw(odkurzacz, 250, 58, 0.92)}
    <rect x="26" y="112" width="58" height="38" rx="6" fill="#8a5a3b" ${linia(3)}/><path d="M44 112 V104 H66 V112" fill="none" ${linia(3.4)}/>${wstaw(DUSZKOLAP_NASZYWKA, 55, 131, 1.1)}`,

  // Strych: zgaszona lampka i osiem par oczu w ciemności.
  strych: () => `${poddasze()}${wstaw(zgaszona, 160, 28, 1.2)}
    ${[
      [40, 118],
      [78, 104],
      [108, 126],
      [212, 122],
      [246, 102],
      [284, 118],
      [62, 74],
      [262, 72],
    ]
      .map(
        ([x, y], index) =>
          `<circle cx="${x - 7}" cy="${y}" r="5.4" fill="#ffffff"/><circle cx="${x + 7}" cy="${y}" r="5.4" fill="#ffffff"/><circle cx="${x - 7 + ((index % 3) - 1)}" cy="${y + 1}" r="2.8" fill="${K}"/><circle cx="${x + 7 + ((index % 3) - 1)}" cy="${y + 1}" r="2.8" fill="${K}"/>`,
      )
      .join("")}
    <text x="160" y="102" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16" fill="#cfc4f2">buu… kto tu?</text>`,

  // Duszki wylatują przez okienko do gier.
  ucieczka:
    () => `<rect width="320" height="168" fill="#4b4a8f"/>${ksiezyc(282, 28, 15)}<path d="M0 142 Q80 122 160 138 T320 132 V168 H0 Z" fill="#39356e"/>
    <path d="M-10 168 V70 L44 18 L98 70 V168 Z" fill="${C.deska}" ${linia(4)}/><path d="M-20 74 L44 10 L108 74" fill="none" stroke="${K}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M-20 74 L44 10 L108 74" fill="none" stroke="#a3324e" stroke-width="6.4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="44" cy="88" r="21" fill="${C.noc}" ${linia(4)}/><path d="M66 82 Q104 60 128 80 T190 62 T262 74" fill="none" stroke="#cfc4f2" stroke-width="2.6" stroke-dasharray="4 7" stroke-linecap="round"/>
    ${wstaw(DUCHY.budzik, 96, 28, 0.66)}${wstaw(DUCHY.burza, 146, 84, 0.66)}${wstaw(DUCHY.buziak, 164, 14, 0.62)}${wstaw(DUCHY.buty, 212, 90, 0.7)}${wstaw(DUCHY.busola, 222, 32, 0.62)}${wstaw(DUCHY.bukiet, 262, 60, 0.58)}${wstaw(DUCHY.burak, 104, 102, 0.6)}`,

  // Sprzęt: odkurzacz babci na honorowym miejscu i zakaz krzyżowania.
  sprzet:
    () => `${poddasze(true)}${blask(108, 84, 74)}${wstaw(odkurzacz, 88, 34, 1.12)}${wstaw(duszkolap("zadowolona", "gest"), 176, 30, 0.92)}
    <g transform="translate(34 40) rotate(-6)"><rect x="-24" y="-26" width="50" height="56" rx="5" fill="#fff6e3" ${linia(3)}/><circle cx="1" cy="-3" r="15" fill="none" stroke="#e8465a" stroke-width="4.4"/><path d="M-8 7 L10 -13 M-8 -13 L10 7" stroke="#7d8aa3" stroke-width="4" stroke-linecap="round"/><text x="1" y="25" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="9.4" fill="${K}">BABCIA</text></g>`,

  // Ktoś w kapeluszu tupie na strychu.
  cien: () => `${poddasze()}<g opacity=".5"><path d="M112 138 V66 Q112 30 160 30 Q208 30 208 66 V138 Z" fill="${K}"/><path d="M136 2 H184 L182 26 H138 Z M124 25 H196 V33 H124 Z" fill="${K}"/></g>
    <circle cx="144" cy="66" r="8" fill="#ffffff"/><circle cx="176" cy="66" r="8" fill="#ffffff"/><circle cx="146" cy="67" r="3.6" fill="${K}"/><circle cx="178" cy="67" r="3.6" fill="${K}"/>
    ${wstaw(duszkolap("zdziwiona", "gora"), 8, 52, 0.76)}<g font-family="Fredoka, sans-serif" font-weight="700" fill="#cfc4f2"><text x="250" y="66" font-size="17" transform="rotate(-8 250 66)">tup</text><text x="262" y="96" font-size="21" transform="rotate(7 262 96)">tup</text></g>`,

  // Buurmistrz w całej okazałości.
  burmistrz:
    () => `${poddasze()}${wstaw(BUURMISTRZ, 150, 12, 1.08)}${wstaw(duszkolap("zdziwiona", "gest"), 14, 44, 0.84)}
    <g transform="translate(294 108) rotate(8)"><path d="M-14 0 H14 L11 22 H-11 Z" fill="#a3324e" ${linia(2.8)}/><path d="M0 0 V-13" ${linia(6)}/><circle cx="0" cy="-16" r="6" fill="${C.zloto}" ${linia(2.6)}/></g>`,

  // Nowa lampka: słoik pełen duszków, a pod nim zadowolony urząd.
  lampka: () => `${poddasze(true)}${blask(160, 62, 96)}<path d="M160 -4 V14" ${linia(3.4)}/>
    <path d="M112 26 H208 Q226 36 226 54 V84 Q226 106 202 106 H118 Q94 106 94 84 V54 Q94 36 112 26 Z" fill="#fff9dc" ${linia(4)}/>
    ${["budzik", "burza", "bukiet", "buziak"].map((id, index) => wstaw(DUCHY[id], 97 + index * 31, 33, 0.48)).join("")}${["busola", "buleczki", "buty", "burak"].map((id, index) => wstaw(DUCHY[id], 98 + index * 31, 69, 0.48)).join("")}
    <rect x="106" y="12" width="108" height="16" rx="5" fill="${C.zloto}" ${linia(3.4)}/><path d="M160 28 l-13 10 M160 28 l13 10" stroke="#e8465a" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="28" r="5" fill="#e8465a" ${linia(2.4)}/>
    ${wstaw(BUURMISTRZ, 232, 62, 0.68)}${wstaw(duszkolap("zadowolona", "gora"), 6, 58, 0.72)}${serce(88, 26, 0.8)}${serce(238, 34, 0.62, "#ff7f98")}`,

  // Strój dla Sówki na wieszaku.
  prezent: () => `${poddasze(true)}${blask(206, 78, 72)}${wstaw(duszkolap("zadowolona", "gest"), 34, 30, 0.96)}
    <path d="M206 22 q8 -14 14 -3 q2 6 -14 14" fill="none" ${linia(3.4)}/><path d="M172 46 L206 32 L240 46" fill="none" ${linia(4)}/>
    <path d="M176 46 H236 L250 82 L236 88 L232 74 V136 H210 V104 H202 V136 H180 V74 L176 88 L162 82 Z" fill="#dcc084" ${linia(3.4)}/><path d="M206 46 V104 M180 98 H232" ${linia(2.4)}/><rect x="180" y="92" width="52" height="8" fill="#8a5a3b" ${linia(2.4)}/><rect x="200" y="90" width="12" height="12" rx="2" fill="${C.zloto}" ${linia(2.2)}/>
    ${wstaw(DUSZKOLAP_NASZYWKA, 191, 68, 0.8)}${wstaw(DUCHY.buziak, 256, 34, 0.7)}`,
};

/** Scena rozmowy (320 × 168). */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.drzwi)(), 320, 168);

/** Portret do nagrody. */
export const portret = (mina) => obrazek(duszkolap(mina));

/** Obrazki zadań: duszek sam (tropienie, czeka na strychu) i w słoiku (złapany). */
export const DOWODY = Object.freeze(
  Object.fromEntries(
    DUSZKI.wskazowki.map(({ id, duszek }) => [
      id,
      obrazek(`<g transform="translate(2 4)">${DUCHY[duszek || id]}</g>`, 68, 70),
    ]),
  ),
);

/** Pieczątka „Strych świeci”, od drugiej edycji z liczbą („×2”). */
export const pieczatka = (ile = 1) => {
  const szerokosc = ile > 1 ? 262 : 232;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 34)"><rect x="8" y="14" width="${szerokosc - 16}" height="42" rx="10" fill="#6a5fa8" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="19" width="${szerokosc - 26}" height="32" rx="7" fill="none" stroke="${C.zloto}" stroke-width="2" stroke-dasharray="5 4"/>
      ${wstaw(DUCHY.buziak, 16, 6, 0.72)}<text x="${szerokosc / 2 + 24}" y="41" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="#ffffff">STRYCH ŚWIECI${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    68,
  );
};
