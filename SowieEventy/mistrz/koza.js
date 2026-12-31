// Event „Krytyczne Hu-hu” — Koza Kamerdyner jako Mistrz Gry (128 × 128, części z silnik/kamerdyner.js): pozy przy stole, taca
// i liźnięcie kostek. Jak w każdym evencie poza Noir jest jedyną czarno-białą postacią; kolorowe są tylko kostki, które trzyma.
import { FRAK, S, SZCZESLIWE_OCZY, USMIECH, glowaKozy, oczyKozy, reka, rekawiczka } from "../silnik/kamerdyner.js";
import { k6, k10, k20 } from "./rzeczy.js";

const K = "#3b2f4a";
const linia = (grubosc) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

/** Oczy przymknięte z zachwytu, gdy Koza Kamerdyner liże. */
export const oczyLizace = SZCZESLIWE_OCZY;
/** Długi język do lizania kostek na tacy (głowa z góry, język w dół). */
export const JEZOR_LIZE = `<path d="M55 61 Q64 66 73 61 V104 Q73 118 64 118 Q55 118 55 104 Z" fill="${S.sredni}" ${linia(3)}/><path d="M64 68 V106" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><path d="M59 78 V92" stroke="${S.jasny}" stroke-width="2" stroke-linecap="round"/>`;
const JEZYCZEK = `<path d="M57 61 Q64 65 71 61 L70 74 Q64 81 58 74 Z" fill="${S.sredni}" ${linia(2.6)}/><path d="M64 65 V74" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`;
const OPOWIADA = `<path d="M57 60 Q64 58 71 60 Q70 69 64 69 Q58 69 57 60 Z" fill="${S.noc}" ${linia(2.4)}/><path d="M60.4 66 Q64 63.6 67.6 66" fill="${S.jasny}"/>`;
const BRWI = `<path d="M44 33 Q51 27 58 32 M70 32 Q77 27 84 33" fill="none" ${linia(3)}/>`;

const lewaNaDole = `${reka("M42 86 Q31 94 34 106")}${rekawiczka(34, 108)}`;
// Srebrna taca na dłoni; `coNaNiej` — rysunek nad tacą (środek góry tacy w 0, 0).
export const TACA = (coNaNiej = "") =>
  `${coNaNiej}<ellipse cx="0" cy="3" rx="31" ry="7" fill="${S.mgla}" ${linia(3)}/><ellipse cx="0" cy="1.6" rx="22" ry="3.6" fill="${S.papier}"/>`;
const KOSTKI_NA_TACY = `${k20(-15, -11, 12, "#7a5bd0", "#b9a4f2", "20")}${k10(4, -12, 11, "#ff9fb2", "#ffd9e1", "7")}${k6(20, -8, 8, "#ffffff", 5, 10)}`;
const PARAWAN = `<path d="M8 128 V92 L36 84 L64 92 L92 84 L120 92 V128 Z" fill="${S.jasny}" ${linia(3.6)}/><path d="M36 84 V128 M64 92 V128 M92 84 V128" ${linia(2.6)}/><path d="M50 104 l4 6 M50 110 l4 -6" ${linia(2)}/><circle cx="78" cy="108" r="6" fill="${S.papier}" ${linia(2.2)}/><path d="M78 104 v4 h3" ${linia(1.8)}/><path d="M18 106 h9 M18 112 h7 M102 104 h9 M102 110 h9 M102 116 h5" stroke="${S.grafit}" stroke-width="2.2" stroke-linecap="round"/>`;

/**
 * Koza Kamerdyner: taca (z kostkami), pusta (taca bez kostek, mina winna), parawan (prowadzi grę zza ekranu Mistrza Gry),
 * opowiada, lize (język na wierzchu i kostka), radosna.
 */
export const MISTRZ_GRY = Object.freeze({
  taca: `${FRAK}${lewaNaDole}${glowaKozy(oczyKozy(0), USMIECH)}<g transform="translate(99 88) scale(0.86)">${TACA(KOSTKI_NA_TACY)}</g>${reka("M84 92 Q90 108 98 102")}${rekawiczka(99, 99)}`,
  pusta: `${FRAK}${lewaNaDole}${glowaKozy(`${oczyKozy(-3, 4.4)}${BRWI}`, `<path d="M58 65 Q61 62 64 64.4 Q67 66.6 70 64" fill="none" ${linia(2.6)}/>`)}<g transform="translate(99 88) scale(0.86)">${TACA()}</g>${reka("M84 92 Q90 108 98 102")}${rekawiczka(99, 99)}`,
  parawan: `<g transform="translate(0 -4)">${FRAK}${glowaKozy(oczyKozy(0), OPOWIADA)}</g>${PARAWAN}${rekawiczka(30, 88)}${rekawiczka(98, 88)}`,
  opowiada: `${FRAK}${lewaNaDole}${glowaKozy(`${oczyKozy(0)}${BRWI}`, OPOWIADA)}${reka("M86 84 Q100 78 102 64")}${rekawiczka(102, 62)}`,
  lize: `${FRAK}${lewaNaDole}${glowaKozy(SZCZESLIWE_OCZY, JEZYCZEK)}${k20(82, 80, 13, "#f0b429", "#ffe08a", "1")}${reka("M88 90 Q100 102 86 95")}${rekawiczka(85, 95)}`,
  radosna: `${FRAK}${glowaKozy(SZCZESLIWE_OCZY, USMIECH)}${reka("M42 84 Q28 78 26 64")}${rekawiczka(26, 62)}${reka("M86 84 Q100 78 102 64")}${rekawiczka(102, 62)}`,
});
