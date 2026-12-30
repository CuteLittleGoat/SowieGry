// Event „Noc Żywych Warzyw” — pozy Kozy Kamerdyner (128 × 128, części z silnik/kamerdyner.js) i samodzielny obrazek na płótno
// Farmy. Osobny mały plik, bo po evencie Koza Kamerdyner mieszka w domu na Farmie (SowiaFarma/ui/lodger.js), a Farma nie musi
// wtedy wczytywać wszystkich scen z grafiki.js. Jak wszędzie jest jedyną czarno-białą postacią.
import { FRAK, S, SZCZESLIWE_OCZY, USMIECH, glowaKozy, oczyKozy, reka, rekawiczka } from "../silnik/kamerdyner.js";

const K = "#3b2f4a";
const linia = (grubosc) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

export const kropla = (x, y, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 Q6 2 0 6 Q-6 2 0 -6 Z" fill="#c8f0ff" stroke="${K}" stroke-width="${(2 / s).toFixed(1)}" stroke-linejoin="round"/>`;
const JEZOR = `<path d="M57 61 Q64 65 71 61 L70 74 Q64 81 58 74 Z" fill="${S.sredni}" ${linia(2.6)}/><path d="M64 65 V74" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`;
const BRWI = `<path d="M44 33 Q51 27 58 32 M70 32 Q77 27 84 33" fill="none" ${linia(3)}/>`;
const rece = `${reka("M42 86 Q31 94 34 106")}${rekawiczka(34, 108)}${reka("M86 86 Q97 94 94 106")}${rekawiczka(94, 108)}`;
export const ZNACZEK = `<path d="M-9 -11 h18 v22 h-18 Z" fill="#ffffff" stroke="${K}" stroke-width="2" stroke-dasharray="3 1.6"/><rect x="-5.4" y="-7.4" width="10.8" height="14.8" fill="#9fd18a"/><path d="M0 -4 C-6 -2 -5 5 0 5 C5 5 6 -2 0 -4 Z" fill="#7bc86c" stroke="${K}" stroke-width="1.2"/>`;
export const WALIZKA = `<path d="M-9 -15 V-21 H9 V-15" fill="none" ${linia(3)}/><rect x="-22" y="-15" width="44" height="30" rx="5" fill="${S.jasny}" ${linia(3)}/><path d="M-12 -15 V15 M12 -15 V15" stroke="${S.ciemny}" stroke-width="4"/><text x="0" y="4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="10" fill="${K}">K.K.</text>`;

/** Koza Kamerdyner: stoi, winna (patrzy w bok), slini (ślinka kapie), radosna, znaczek (liże znaczek), walizka. */
export const KAMERDYNER = Object.freeze({
  stoi: `${FRAK}${rece}${glowaKozy(oczyKozy(0), `<path d="M59 63.5 Q64 65.5 69 63.5" fill="none" ${linia(2.6)}/>`)}`,
  winna: `${FRAK}${rece}${glowaKozy(`${oczyKozy(-3, 4.4)}${BRWI}`, `<path d="M58 65 Q61 62 64 64.4 Q67 66.6 70 64" fill="none" ${linia(2.6)}/>`)}`,
  slini: `${FRAK}${rece}${glowaKozy(`${oczyKozy(0, 6.4)}${BRWI}`, JEZOR)}${kropla(58, 84)}${kropla(69, 92, 1.2)}`,
  radosna: `${FRAK}${glowaKozy(SZCZESLIWE_OCZY, USMIECH)}${reka("M42 84 Q28 78 26 64")}${rekawiczka(26, 62)}${reka("M86 84 Q100 78 102 64")}${rekawiczka(102, 62)}`,
  znaczek: `${FRAK}${reka("M42 86 Q31 94 34 106")}${rekawiczka(34, 108)}${glowaKozy(SZCZESLIWE_OCZY, JEZOR)}<g transform="translate(76 82) scale(0.9) rotate(12)">${ZNACZEK}</g>${reka("M88 88 Q98 98 86 92")}${rekawiczka(85, 92)}`,
  walizka: `${FRAK}${reka("M42 86 Q30 92 28 100")}<g transform="translate(24 121) scale(0.86)">${WALIZKA}</g>${rekawiczka(24, 103)}${reka("M86 84 Q100 78 102 64")}${rekawiczka(102, 62)}${glowaKozy(oczyKozy(0), USMIECH)}`,
});
/** Koza Kamerdyner jako samodzielny obrazek (Farma: przy namiocie i w domu). */
export const kamerdyner = (mina = "stoi") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">${KAMERDYNER[mina] || KAMERDYNER.stoi}</svg>`;
