// Event „Krytyczne Hu-hu” — wspólne klocki rysunków przygód (sceny-przygod.js, sceny-dodatku.js, sceny-nowych-gier.js):
// wstawianie rysunku, napisy, oczka zależne od miny, gwiazdki, dymki i tła czterech pierwszych światów.
import { linia } from "./sowa.js";

const K = "#3b2f4a";
const ZLOTO = "#ffc933";
export const wstaw = (x, y, skala, rysunek, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
export const napis = (tekst, x, y, wielkosc, kolor = K, dodatek = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${wielkosc}" fill="${kolor}" ${dodatek}>${tekst}</text>`;
export const oczka = (x, y, r = 4, mina = "zwykla") =>
  mina === "zadowolona"
    ? `<path d="M${x - r * 2.4} ${y + 1} q${r} ${-r * 1.6} ${r * 2} 0 M${x + r * 0.4} ${y + 1} q${r} ${-r * 1.6} ${r * 2} 0" fill="none" ${linia(2.2)}/>`
    : `<circle cx="${x - r * 1.4}" cy="${y}" r="${r}" fill="#fff" ${linia(1.8)}/><circle cx="${x + r * 1.4}" cy="${y}" r="${r}" fill="#fff" ${linia(1.8)}/><circle cx="${x - r * 1.3}" cy="${y}" r="${r * (mina === "zdziwiona" ? 0.35 : 0.55)}" fill="${K}"/><circle cx="${x + r * 1.5}" cy="${y}" r="${r * (mina === "zdziwiona" ? 0.35 : 0.55)}" fill="${K}"/>`;
export const gwiazdka = (x, y, s, kolor = ZLOTO) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 l2.6 6 6.4 .6 -4.8 4.4 1.4 6.4 -5.6 -3.4 -5.6 3.4 1.4 -6.4 -4.8 -4.4 6.4 -.6 Z" fill="${kolor}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;
export const serce = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-10 -1 -8 -9 -3 -8 Q0 -7 0 -4 Q0 -7 3 -8 C8 -9 10 -1 0 6 Z" fill="#ff7f98" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`;
export const dymek = (x, y, w, tekst, wielkosc = 10) =>
  `<path d="M${x} ${y} h${w} q7 0 7 7 v10 q0 7 -7 7 h${-w * 0.55} l-7 8 v-8 h${-(w * 0.45 - 7)} q-7 0 -7 -7 v-10 q0 -7 7 -7 Z" fill="#ffffff" ${linia(2.2)}/>${napis(tekst, x + w / 2, y + 12 + wielkosc / 3, wielkosc)}`;
export const iskry = (miejsca) =>
  miejsca.map(([x, y, s], index) => gwiazdka(x, y, s, index % 2 ? "#ffe9a8" : ZLOTO)).join("");
export const kaluza = (x, y, w, kolor) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.22}" fill="${kolor}" ${linia(2.4)}/>`;

// ---------- Tła światów ----------

// Neurosowa: rdzawe pustkowie z ruinami miasta.
export const RDZA = `<rect width="320" height="168" fill="#f7cb95"/><circle cx="258" cy="42" r="26" fill="#fff1c4"/><circle cx="258" cy="42" r="36" fill="#fff1c4" opacity=".35"/>
  <path d="M0 112 V74 H16 V60 H34 V82 H44 V50 L58 44 V88 H74 V66 H92 V96 H112 V58 L124 66 V92 H146 V78 H160 V100 H182 V70 H194 V56 H208 V90 H232 V80 H246 V98 H268 V62 L282 70 V88 H300 V76 H320 V112 Z" fill="#d98e5c"/>
  <path d="M20 66 h6 v6 h-6 Z M50 56 h5 v6 h-5 Z M80 72 h6 v6 h-6 Z M116 70 h5 v6 h-5 Z M198 64 h5 v6 h-5 Z M272 72 h5 v6 h-5 Z" fill="#b9673a"/>
  <path d="M0 106 Q80 96 160 104 T320 102 V168 H0 Z" fill="#c4774a" ${linia(3)}/>`;
// Wypad 2½: pustynia ze skałami.
export const PUSTYNIA = `<rect width="320" height="168" fill="#f6eeb4"/><circle cx="58" cy="34" r="20" fill="#fff9dc"/>
  <path d="M0 104 L22 62 H60 L80 104 Z M210 104 L228 50 H284 L306 104 Z" fill="#d8a866"/><path d="M22 62 H60 L64 72 H18 Z M228 50 H284 L288 62 H224 Z" fill="#c48f4e"/>
  <path d="M0 100 Q100 92 180 100 T320 96 V168 H0 Z" fill="#e3c07c" ${linia(3)}/><path d="M112 132 q8 -5 16 0 M226 142 q8 -5 16 0 M150 156 q8 -5 16 0" fill="none" stroke="#c48f4e" stroke-width="2.6" stroke-linecap="round"/>`;
export const kaktus = (x, y, s) =>
  wstaw(
    x,
    y,
    s,
    `<path d="M-7 0 V-34 Q0 -44 7 -34 V0 Z" fill="#7fb56a" ${linia(3)}/><path d="M-7 -14 h-9 v-10 M7 -20 h9 v-10" fill="none" ${linia(9)}/><path d="M-7 -14 h-9 v-10 M7 -20 h9 v-10" fill="none" stroke="#7fb56a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-39" r="4" fill="#ff9fb2" ${linia(2)}/>`,
  );
// Młotek Fantasy: domki z pruskiego muru i zielony księżyc z sera.
export const KSIEZYC = `<circle r="24" fill="#b9e07a" ${linia(3)}/><circle cx="-8" cy="-8" r="5" fill="#97c65a"/><circle cx="9" cy="2" r="6.4" fill="#97c65a"/><circle cx="-5" cy="11" r="3.6" fill="#97c65a"/><circle cx="11" cy="-12" r="2.8" fill="#97c65a"/>`;
export const domek = (x, y, w, h, kolor) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9cbb4" ${linia(2.6)}/><path d="M${x - 5} ${y} L${x + w / 2} ${y - w * 0.62} L${x + w + 5} ${y} Z" fill="${kolor}" ${linia(2.6)}/><path d="M${x} ${y + h * 0.4} H${x + w} M${x + w / 2} ${y} V${y + h}" stroke="#7a5b45" stroke-width="3"/><rect x="${x + w * 0.18}" y="${y + 6}" width="${w * 0.2}" height="9" fill="#ffd97a" ${linia(1.6)}/>`;
// Młotek 40 000: katedra wielkości planety.
export const luk = (x) =>
  `<path d="M${x} 126 V56 Q${x + 24} 14 ${x + 48} 56 V126 Z" fill="#3a3664" ${linia(3)}/><path d="M${x + 24} 38 V126 M${x} 78 H${x + 48}" stroke="#575092" stroke-width="3"/><path d="M${x + 14} 62 l10 -14 10 14 -10 12 Z" fill="#8f7fe0" opacity=".75"/>`;
export const swieca = (x, y) =>
  `<rect x="${x - 4}" y="${y - 18}" width="8" height="18" rx="2" fill="#fff6e3" ${linia(2.2)}/><path d="M${x} ${y - 32} q6 7 0 12 q-6 -5 0 -12 Z" fill="${ZLOTO}" ${linia(1.8)}/><circle cx="${x}" cy="${y - 25}" r="12" fill="#ffe08a" opacity=".22"/>`;
export const KATEDRA = `<rect width="320" height="168" fill="#2f2b55"/>${luk(20)}${luk(94)}${luk(178)}${luk(252)}<path d="M80 0 V126 M156 0 V126 M164 0 V126 M240 0 V126" stroke="#4b4585" stroke-width="8"/>
  <path d="M0 122 H320 V168 H0 Z" fill="#5a4a8a" ${linia(3)}/><path d="M0 144 H320 M40 122 L24 168 M120 122 L112 168 M200 122 L208 168 M280 122 L296 168" stroke="#463a70" stroke-width="2.6"/>`;

// ---------- Drobiazgi ----------

export const PARA = `<path d="M-6 0 q-7 -8 0 -15 t0 -15 M8 2 q-7 -8 0 -15 t0 -15" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
export const zzz = (x, y) =>
  napis("z", x, y, 11, "#ffffff") + napis("z", x + 9, y - 9, 15, "#ffffff") + napis("Z", x + 21, y - 21, 20, "#ffffff");
// Promienie za skarbem w zakończeniu przygody.
export const PROMIENIE = (kolor) =>
  `<g fill="${kolor}" opacity=".5">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((kat) => `<path transform="rotate(${kat} 160 84)" d="M160 84 L148 -130 H172 Z"/>`).join("")}</g>`;
