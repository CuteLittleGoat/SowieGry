// Event „Sowiedźmin i Potwór z Grządek” — rysunki SVG do Dziupli, okna przy portalu, Księgi Potworów i zasadzki
// (Analiza 21): Sowiedźmin odzyskujący ekwipunek, sześć potworów, sceny rozmów, pieczątka. Kontur jak w całym Sowim
// Świecie. Wszystko jest kolorowe oprócz Kozy Kamerdynera: jest czarno-biała, bo przyszła z eventu „Kto liże cukierki?”
// (jej części są skopiowane z noir/grafiki.js, a tamten plik zostaje bez zmian). Rzeczy leżące na Farmie są w rzeczy.js.
import { SOWIEDZMIN_BODY_SVG, SOWIEDZMIN_MIECZE } from "../../shared/world/species.js";
import { RZECZY, WIR_SVG, leszy, wnetrze } from "./rzeczy.js";

const K = "#3b2f4a";
const C = Object.freeze({
  zloto: "#ffd23f",
  dziob: "#f59e3b",
  portal: "#6b3fb8",
  portalJasny: "#9a6be8",
  rekaw: "#6b4a3a",
  bordo: "#a3324e",
  trawa: "#9fd18a",
  trawaCien: "#7bbd70",
  ziemia: "#a5784f",
  ziemiaCien: "#8a5a3b",
  noc: "#2c2a55",
  nocTrawa: "#3f5f63",
  papier: "#fff1d6",
  roz: "#ff9fb2",
});

let numer = 0;
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const rzecz = (id) => wnetrze(RZECZY[id]);
const iskra = (x, y, r, kolor = "#ffffff") =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;
const iskry = (lista, kolor) => lista.map(([x, y, r]) => iskra(x, y, r, kolor)).join("");
const napis = (x, y, rozmiar, tekst, kolor = K) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${rozmiar}" fill="${kolor}">${tekst}</text>`;

// ---------- Sowiedźmin (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/><circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  // Przymknięte powieki: „Hu.”
  hu: `<circle cx="46" cy="57" r="14" fill="#fff"/><circle cx="82" cy="57" r="14" fill="#fff"/><circle cx="48" cy="60.6" r="8" fill="${K}"/><circle cx="84" cy="60.6" r="8" fill="${K}"/><circle cx="50.6" cy="58.8" r="2.6" fill="#fff"/><circle cx="86.6" cy="58.8" r="2.6" fill="#fff"/>
    <path d="M32 56 A14 14 0 0 1 60 56 Q46 52 32 56 Z M68 56 A14 14 0 0 1 96 56 Q82 52 68 56 Z" fill="#e3deef"/><path d="M32 56 Q46 52 60 56 M68 56 Q82 52 96 56" fill="none" ${linia(3.4)}/>
    <circle cx="46" cy="57" r="14" fill="none" stroke="${K}" stroke-width="4"/><circle cx="82" cy="57" r="14" fill="none" stroke="${K}" stroke-width="4"/>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14.5"/><circle cx="82" cy="57" r="14.5"/></g>
    <circle cx="47" cy="58" r="5.8" fill="${K}"/><circle cx="83" cy="58" r="5.8" fill="${K}"/><circle cx="49" cy="56" r="2" fill="#fff"/><circle cx="85" cy="56" r="2" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};
const REKAW = `fill="${C.rekaw}" ${linia(4)}`;
const LEWE = `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${REKAW}/>`;
const PRAWE = `<path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${REKAW}/>`;
const PRAWE_GORA = `<path d="M92 82 C98 90 110 88 120 76 C124 68 122 62 118 60 C106 60 94 68 92 82 Z" ${REKAW}/>`;
const SKRZYDLA = {
  dol: `${LEWE}${PRAWE}`,
  gest: `${LEWE}${PRAWE_GORA}`,
  gora: `<path d="M36 82 C30 90 18 88 8 76 C4 68 6 62 10 60 C22 60 34 68 36 82 Z" ${REKAW}/>${PRAWE_GORA}`,
};
const STOPA = (x) =>
  `<path d="M${x} 121 Q${x - 1} 113 ${x + 8} 111 Q${x + 17} 113 ${x + 16} 121 Q${x + 13} 124 ${x + 11} 121 Q${x + 8} 124 ${x + 5} 121 Q${x + 2} 124 ${x} 121 Z" fill="${C.dziob}" ${linia(3.5)}/>`;
// Garnek na głowie, dopóki gracz nie znajdzie pierwszej rzeczy.
const GARNEK = `<g transform="rotate(-9 64 24)"><path d="M95 14 Q112 12 112 20 Q112 27 95 27" fill="none" ${linia(8)}/><path d="M95 14 Q112 12 112 20 Q112 27 95 27" fill="none" stroke="#8fa3c4" stroke-width="3" stroke-linecap="round"/>
  <path d="M32 6 Q32 0 38 0 H90 Q96 0 96 6 V34 H32 Z" fill="#a9bcdc" ${linia(4)}/><rect x="27" y="30" width="74" height="9" rx="4.5" fill="#cfdcf2" ${linia(3.4)}/><path d="M41 8 V24" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="M76 6 l5 5 -4 4 5 5" fill="none" stroke="#7086ac" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const TULOW = wnetrze(SOWIEDZMIN_BODY_SVG);
// Tułów bez mieczy, których Sowiedźmin jeszcze nie ma.
const tulow = ({ stalowy, srebrny }) =>
  Object.entries({ stalowy, srebrny }).reduce(
    (rysunek, [id, jest]) => (jest ? rysunek : rysunek.replace(SOWIEDZMIN_MIECZE[id], "")),
    TULOW,
  );
const KOMPLET = Object.freeze({ garnek: false, stalowy: true, srebrny: true });
const SAM_GARNEK = Object.freeze({ garnek: true, stalowy: false, srebrny: false });

/** Sowiedźmin; mina: zwykla, hu, zdziwiona, zadowolona; skrzydła: dol, gest, gora; `ma` — { garnek, stalowy, srebrny }. */
const sowiedzmin = (mina = "zwykla", skrzydla = "dol", ma = KOMPLET) =>
  `${STOPA(42)}${STOPA(70)}${tulow(ma)}${ma.garnek ? GARNEK : ""}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// Co Sowiedźmin ma już na sobie: garnek schodzi po pierwszej znalezionej rzeczy.
const PRZED = Object.freeze({ ile: 0, znalezione: [], final: 0 }); // zanim gracz coś znajdzie
const ekwipunek = (sprawa) => {
  const jest = (id) => sprawa.znalezione.some((entry) => entry.id === id);
  return { garnek: !sprawa.ile, stalowy: jest("stalowy"), srebrny: jest("srebrny") };
};

// ---------- Koza Kamerdyner — jedyna czarno-biała ----------

const S = Object.freeze({
  noc: "#2f2b38",
  ciemny: "#4a4554",
  grafit: "#565161",
  sredni: "#87828f",
  jasny: "#b5b1bd",
  mgla: "#dcd9e1",
  papier: "#f4f2f6",
});
const glowaKozy = (oczy, pysk) => `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M51 27 C41 22 37 11 42 2 C46 10 53 14 59 22 Z" fill="${S.sredni}"/><path d="M77 27 C87 22 91 11 86 2 C82 10 75 14 69 22 Z" fill="${S.sredni}"/>
    <path d="M42 41 C29 33 18 36 14 45 C22 53 35 53 43 49 Z" fill="${S.mgla}"/><path d="M86 41 C99 33 110 36 114 45 C106 53 93 53 85 49 Z" fill="${S.mgla}"/>
    <path d="M64 19 C82 19 91 32 89 47 C87 62 77 71 64 71 C51 71 41 62 39 47 C37 32 46 19 64 19 Z" fill="${S.papier}"/></g>
  <path d="M55 21 Q58 30 63 27 Q66 33 72 22 Q64 16 55 21 Z" fill="${S.mgla}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="64" cy="58" rx="14.5" ry="9.5" fill="${S.mgla}"/>
  <path d="M59.5 54 l1.6 2 M68.5 54 l-1.6 2" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="46.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/><ellipse cx="81.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/>${oczy}${pysk}`;
const FRAK = `<g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M50 112 V122 H60 V112 Z M68 112 V122 H78 V112 Z" fill="${S.noc}"/><path d="M43 78 C35 88 33 104 37 116 H91 C95 104 93 88 85 78 Q64 69 43 78 Z" fill="${S.grafit}"/>
    <path d="M52 76 L64 108 L76 76 Q64 71 52 76 Z" fill="${S.papier}" stroke-width="3"/></g><circle cx="64" cy="93" r="1.9" fill="${K}"/><circle cx="64" cy="100" r="1.9" fill="${K}"/>
  <path d="M58 70 Q64 84 70 70 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M64 83 L50 76 V90 Z M64 83 L78 76 V90 Z" fill="${S.noc}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="64" cy="83" r="3.4" fill="${S.ciemny}" stroke="${K}" stroke-width="2"/>`;
const reka = (d) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${S.grafit}" stroke-width="7" stroke-linecap="round"/>`;
const rekawiczka = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="6.6" fill="#ffffff" stroke="${K}" stroke-width="3"/><path d="M${x - 2} ${y + 1} v3 M${x + 2} ${y + 1} v3" stroke="${S.jasny}" stroke-width="1.6" stroke-linecap="round"/>`;
const oczyKozy = (dx, r = 5.4) =>
  `<circle cx="53" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="75" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="${53 + dx}" cy="44.6" r="${r}" fill="${K}"/><circle cx="${75 + dx}" cy="44.6" r="${r}" fill="${K}"/><circle cx="${54.8 + dx}" cy="42.4" r="1.9" fill="#fff"/><circle cx="${76.8 + dx}" cy="42.4" r="1.9" fill="#fff"/>`;
// Język wyciągnięty w bok, na liść sałaty (rysowany nad główką).
const JEZYK = `<path d="M58 62 Q64 66 70 62 Q70 74 60 82 Q50 88 46 81 Q44 74 52 71 Q57 68 58 62 Z" fill="${S.sredni}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M63 66 Q62 74 53 79" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`;
const SZCZESLIWE_OCZY = `<path d="M46 46 Q53 37 60 46 M68 46 Q75 37 82 46" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
const USMIECH = `<path d="M57 61 Q64 69 71 61" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;

// Główka sałaty w kolorze (48 × 44).
const GLOWKA = `<g ${linia(2.8)}><path d="M8 30 Q-1 18 10 12 Q14 1 24 6 Q34 1 38 12 Q49 18 40 30 Q34 42 24 42 Q14 42 8 30 Z" fill="#7bc86c"/><path d="M14 30 Q8 20 17 15 Q24 8 31 15 Q40 20 34 30 Q30 38 24 38 Q18 38 14 30 Z" fill="#b5ec98"/></g><path d="M24 17 V36 M17 23 Q22 25 24 31 M31 23 Q26 25 24 31" fill="none" stroke="#6fae5c" stroke-width="2.2" stroke-linecap="round"/>`;

/** Koza Kamerdyner: lize (przyłapana z sałatą), stoi (niewinna mina), szczesliwa (sałata na własnej grządce). */
const KAMERDYNER = {
  // Kolejność: ręka za sałatą, język na liściu, a rękawiczka trzyma główkę od przodu — nic przez nic nie przenika.
  lize: `${FRAK}${reka("M86 86 Q97 92 101 104")}${rekawiczka(101, 107)}${reka("M44 88 Q24 92 24 106")}${wstaw(GLOWKA, 16, 72, 0.96)}
    ${glowaKozy(`${oczyKozy(0, 3.6)}<path d="M45 32 Q51 28 57 31 M71 31 Q77 28 83 32" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`, JEZYK)}${rekawiczka(38, 112)}`,
  stoi: `${FRAK}${reka("M42 86 Q31 94 34 106")}${rekawiczka(34, 108)}${reka("M86 86 Q97 94 94 106")}${rekawiczka(94, 108)}${glowaKozy(oczyKozy(-2.6), `<path d="M59 63.5 Q64 65.5 69 63.5" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`)}`,
  szczesliwa: `${FRAK}${glowaKozy(SZCZESLIWE_OCZY, USMIECH)}${reka("M42 86 Q34 98 46 102")}${reka("M86 86 Q94 98 82 102")}${wstaw(GLOWKA, 42, 78, 0.92)}${rekawiczka(44, 103)}${rekawiczka(84, 103)}`,
};

// ---------- Potwory z Księgi (128 × 128) ----------

const oczka = (x1, x2, y, r = 7, z = 4.4) =>
  [x1, x2]
    .map(
      (x) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" ${linia(3)}/><circle cx="${x}" cy="${y + 0.6}" r="${z}" fill="${K}"/><circle cx="${x + z * 0.38}" cy="${y - z * 0.4}" r="${z * 0.36}" fill="#ffffff"/>`,
    )
    .join("");
const rumience = (x1, x2, y) =>
  `<ellipse cx="${x1}" cy="${y}" rx="5" ry="3" fill="${C.roz}"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="3" fill="${C.roz}"/>`;

// Utopiec: mokry, z liliowym liściem na głowie i w żółtych kaloszach, z których wystają płetwy.
const UTOPIEC = `<ellipse cx="64" cy="119" rx="46" ry="6" fill="#8fd3ff" ${linia(2.4)}/>
  <path d="M44 92 V106 H36 Q26 108 27 116 H56 V92 Z M84 92 V106 H92 Q102 108 101 116 H72 V92 Z" fill="${C.zloto}" ${linia(3)}/><path d="M42 96 L30 86 L34 98 Z M86 96 L98 86 L94 98 Z" fill="#6fc4b0" ${linia(2.4)}/>
  <path d="M34 66 Q14 70 12 86 Q18 84 20 90 Q26 84 30 90 Q32 80 38 78 Z M94 66 Q114 70 116 86 Q110 84 108 90 Q102 84 98 90 Q96 80 90 78 Z" fill="#6fc4b0" ${linia(3)}/>
  <path d="M64 24 C88 24 98 44 98 66 C98 88 84 100 64 100 C44 100 30 88 30 66 C30 44 40 24 64 24 Z" fill="#7fd6bf" ${linia(4)}/><ellipse cx="64" cy="82" rx="21" ry="14" fill="#c9f2e2"/>
  <path d="M40 30 Q64 16 88 30 Q78 38 64 36 L70 27 L58 36 Q46 36 40 30 Z" fill="#6fae5c" ${linia(3)}/><circle cx="52" cy="25" r="5" fill="${C.roz}" ${linia(2.2)}/>
  ${oczka(50, 78, 54, 10, 6)}<path d="M52 72 Q64 80 76 72" fill="none" ${linia(3)}/>${rumience(38, 90, 66)}
  <path d="M106 40 q6 8 0 12 q-6 -4 0 -12 Z M20 46 q5 7 0 10 q-5 -3 0 -10 Z" fill="#8fd3ff" ${linia(2.2)}/>`;

// Kikimora: trochę krab, trochę pająk — skorupka, sześć odnóży, dwa szczypce, czworo oczu i chustka w kropki. Robi na
// drutach (włóczka zamiast pajęczyny) i kicha od mięty.
const ODNOZE = (d) =>
  `<path d="${d}" fill="none" ${linia(10)}/><path d="${d}" fill="none" stroke="#a86fd0" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const ODBICIE = 'transform="matrix(-1 0 0 1 128 0)"';
const ODNOZA = `${ODNOZE("M88 88 L108 74 L119 96")}${ODNOZE("M84 96 L103 88 L111 110")}${ODNOZE("M76 100 L91 100 L96 118")}`;
const SZCZYPCE = `${ODNOZE("M90 72 Q106 66 106 52")}<path d="M106 54 C92 48 92 28 104 20 C105 28 107 32 111 34 C112 30 113 26 118 24 C126 38 120 54 106 54 Z" fill="#ff8f8f" ${linia(3.2)}/><path d="M99 40 Q100 32 103 28" fill="none" stroke="#ffd0d0" stroke-width="3" stroke-linecap="round"/>`;
const KIKIMORA = `<ellipse cx="64" cy="120" rx="46" ry="5" fill="${K}" opacity=".16"/>${ODNOZA}<g ${ODBICIE}>${ODNOZA}</g>${SZCZYPCE}<g ${ODBICIE}>${SZCZYPCE}</g>
  <path d="M64 42 C90 42 101 58 100 76 C98 96 84 106 64 106 C44 106 30 96 28 76 C27 58 38 42 64 42 Z" fill="#c58ae0" ${linia(4)}/><path d="M42 92 Q64 104 86 92 Q82 101 64 102 Q46 101 42 92 Z" fill="#e8c8f5"/>
  <path d="M34 60 Q40 34 64 34 Q88 34 94 60 Q80 50 64 50 Q48 50 34 60 Z" fill="#e0574a" ${linia(3.2)}/><path d="M60 35 L48 22 Q58 20 64 31 Q70 20 80 22 L68 35 Z" fill="#e0574a" ${linia(3)}/><g fill="${C.papier}"><circle cx="46" cy="47" r="2.6"/><circle cx="57" cy="42" r="2.6"/><circle cx="71" cy="42" r="2.6"/><circle cx="82" cy="47" r="2.6"/></g>
  ${oczka(50, 78, 67, 9.4, 6)}${oczka(36.5, 91.5, 73, 4.6, 2.9)}<circle cx="64" cy="77" r="4" fill="#ff7d7d" ${linia(2.2)}/><path d="M58 86 Q64 91 70 86" fill="none" ${linia(2.8)}/>${rumience(45, 83, 81)}
  <path d="M71 80 l9 4 M70 84 l6 8 M73 76 l9 -1" stroke="#8fd3ff" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M22 24 Q14 40 20 60 Q26 84 14 104" fill="none" stroke="#ff9fd0" stroke-width="2.6" stroke-linecap="round"/><path d="M4 6 L36 34" ${linia(4.4)}/><path d="M4 6 L36 34" stroke="${C.zloto}" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="13" cy="110" r="10" fill="${C.roz}" ${linia(3)}/><path d="M5 106 Q13 103 21 109 M5 113 Q13 109 20 115 M11 101 Q17 109 13 119" fill="none" stroke="#d9607a" stroke-width="2" stroke-linecap="round"/>`;

// Południca: słomkowy kapelusz, sukienka jak słońce i opaska do spania na szyi; w nocy śpi.
const POLUDNICA = `<circle cx="104" cy="22" r="13" fill="${C.zloto}" ${linia(3)}/><path d="M104 2 v-4 M122 22 h5 M117 9 l4 -4 M91 9 l-4 -4" stroke="${C.zloto}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="64" cy="121" rx="34" ry="5" fill="${K}" opacity=".16"/><path d="M50 74 C40 92 32 106 28 118 Q38 114 44 119 Q54 113 64 119 Q74 113 84 119 Q90 114 100 118 C96 106 88 92 78 74 Z" fill="${C.zloto}" ${linia(4)}/><path d="M46 96 Q64 104 82 96 M40 108 Q64 116 88 108" fill="none" stroke="#f59e3b" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M38 44 Q34 78 42 92 Q50 88 50 70 Z M90 44 Q94 78 86 92 Q78 88 78 70 Z" fill="#f0c27b" ${linia(3)}/><path d="M64 28 C82 28 88 42 87 54 C86 70 76 78 64 78 C52 78 42 70 41 54 C40 42 46 28 64 28 Z" fill="#ffe3c4" ${linia(3.6)}/>
  ${oczka(53, 75, 55, 7.6, 4.8)}<path d="M57 67 Q64 72 71 67" fill="none" ${linia(2.8)}/>${rumience(46, 82, 65)}
  <ellipse cx="64" cy="36" rx="44" ry="10" fill="#f3d68a" ${linia(3.6)}/><path d="M42 33 Q42 10 64 10 Q86 10 86 33 Q64 40 42 33 Z" fill="#f3d68a" ${linia(3.4)}/><path d="M42 30 Q64 37 86 30" fill="none" stroke="#e0574a" stroke-width="5"/>
  <path d="M44 78 Q64 88 84 78" fill="none" ${linia(2.4)}/><path d="M50 80 Q50 90 58 90 Q63 90 64 86 Q65 90 70 90 Q78 90 78 80 Q64 86 50 80 Z" fill="#8a7bd8" ${linia(2.6)}/>`;

// Bies: włochaty, z zakręconymi rogami i ogonem, którym wyciera pysk.
const BIES = `<ellipse cx="64" cy="121" rx="42" ry="5" fill="${K}" opacity=".16"/><path d="M98 96 Q122 92 118 72 Q115 60 104 62" fill="none" ${linia(12)}/><path d="M98 96 Q122 92 118 72 Q115 60 104 62" fill="none" stroke="#7a4a8a" stroke-width="6" stroke-linecap="round"/><path d="M106 54 Q90 54 86 68 Q94 74 102 70 Q112 66 106 54 Z" fill="#c58ae0" ${linia(3)}/>
  <path d="M34 42 C18 40 10 26 16 14 Q20 8 26 14 Q22 24 40 28 Z M94 42 C110 40 118 26 112 14 Q108 8 102 14 Q106 24 88 28 Z" fill="${C.papier}" ${linia(3.4)}/><path d="M18 22 l7 -3 M24 31 l6 -5 M110 22 l-7 -3 M104 31 l-6 -5" stroke="#d3aa74" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M64 22 L72 28 L82 24 L86 34 L98 36 L96 48 L106 56 L100 66 L108 78 L98 86 L102 100 L90 104 L88 117 L74 114 L64 121 L54 114 L40 117 L38 104 L26 100 L30 86 L20 78 L28 66 L22 56 L32 48 L30 36 L42 34 L46 24 L56 28 Z" fill="#9a62ad" ${linia(4)}/>
  <ellipse cx="64" cy="76" rx="25" ry="19" fill="#e3b8ee" ${linia(3)}/>${oczka(50, 78, 52, 9, 5.6)}<ellipse cx="64" cy="67" rx="7" ry="4.6" fill="${K}"/><path d="M50 80 Q64 92 78 80" fill="none" ${linia(3.2)}/><path d="M55 83.4 l3 6 3 -4 M73 83.4 l-3 6 -3 -4" fill="#ffffff" ${linia(2)}/>${rumience(40, 88, 68)}`;

// Strzyga: dwa rzędy lśniących zębów, szczoteczka i kubek.
const STRZYGA = `<ellipse cx="64" cy="121" rx="36" ry="5" fill="${K}" opacity=".16"/><path d="M36 66 Q12 60 8 84 Q16 80 20 86 Q26 80 32 88 Z M92 66 Q116 60 120 84 Q112 80 108 86 Q102 80 96 88 Z" fill="#5f7fc0" ${linia(3.4)}/>
  <path d="M42 34 L32 10 L56 24 Z M86 34 L96 10 L72 24 Z" fill="#5f7fc0" ${linia(3.4)}/><path d="M64 22 C90 22 100 44 98 70 C96 100 84 116 64 116 C44 116 32 100 30 70 C28 44 38 22 64 22 Z" fill="#7f9fe0" ${linia(4)}/>
  <path d="M64 40 C58 32 40 32 37 50 C36 68 52 72 64 64 C76 72 92 68 91 50 C88 32 70 32 64 40 Z" fill="#dfe8ff"/>${oczka(50, 78, 51, 9.6, 5.8)}
  <path d="M42 70 Q64 64 86 70 Q86 96 64 98 Q42 96 42 70 Z" fill="${C.bordo}" ${linia(3.2)}/><path d="M45 71 Q64 66 83 71 V78 H45 Z M48 88 Q64 82 80 88 Q74 96 64 96.4 Q54 96 48 88 Z" fill="#ffffff" ${linia(2.2)}/><path d="M53 70 V78 M61 68.6 V78 M69 68.6 V78 M77 70 V78 M57 86 V95 M65 85 V96 M73 86 V94" ${linia(1.6)}/>
  <path d="M59 62 H69 L64 67 Z" fill="${C.dziob}" ${linia(2)}/>${rumience(38, 90, 66)}<path d="M96 104 L116 74" ${linia(8)}/><path d="M96 104 L116 74" stroke="#6ff2c4" stroke-width="4" stroke-linecap="round"/><path d="M108 74 L117 80 L122 71 L113 65 Z" fill="#ffffff" ${linia(2.4)}/>${iskra(38, 84, 6, "#ffffff")}${iskra(106, 52, 5, "#ffffff")}`;

/** Potwory z Księgi (identyfikatory z ksiega.js). */
export const POTWORY = Object.freeze({
  utopiec: obrazek(UTOPIEC),
  kikimora: obrazek(KIKIMORA),
  poludnica: obrazek(POLUDNICA),
  bies: obrazek(BIES),
  leszy: obrazek(leszy({ macha: true })),
  strzyga: obrazek(STRZYGA),
});

// Zwierzaki, które w nocy świecą oczami na polu.
const JEZ = `<ellipse cx="64" cy="112" rx="44" ry="5" fill="${K}" opacity=".16"/><path d="M20 96 L10 84 L20 80 L12 64 L26 64 L24 46 L38 52 L44 34 L56 46 L68 32 L74 48 L90 42 L88 58 L100 64 L94 78 L106 100 Q96 112 64 112 Q30 112 20 96 Z" fill="#8a5a3b" ${linia(4)}/>
  <path d="M64 62 Q92 56 104 78 Q118 86 116 94 Q110 112 80 112 Q54 110 52 88 Q52 68 64 62 Z" fill="#f0d3a4" ${linia(3.4)}/>${oczka(74, 94, 82, 7, 4.6)}<circle cx="115" cy="91" r="5" fill="${K}"/><path d="M92 100 Q100 104 106 99" fill="none" ${linia(2.8)}/><ellipse cx="70" cy="96" rx="5" ry="3" fill="${C.roz}"/><path d="M44 28 Q44 16 56 18 Q62 8 68 20 Q76 30 64 38 Q48 42 44 28 Z" fill="#e0574a" ${linia(2.6)}/><path d="M57 18 Q56 12 60 9" fill="none" ${linia(2.4)}/>`;
const DZIK_SZLAFMYCA = `<ellipse cx="64" cy="120" rx="44" ry="5" fill="${K}" opacity=".16"/><path d="M34 44 C20 34 18 24 24 16 C36 18 46 28 48 36 Z M94 44 C108 34 110 24 104 16 C92 18 82 28 80 36 Z" fill="#8a6a5c" ${linia(4)}/>
  <path d="M64 28 C92 28 108 46 108 74 C108 102 90 118 64 118 C38 118 20 102 20 74 C20 46 36 28 64 28 Z" fill="#a58272" ${linia(4)}/><path d="M38 58 Q46 66 54 58 M74 58 Q82 66 90 58" fill="none" ${linia(4)}/>
  <path d="M42 98 L37 84 Q46 86 49 95 Z M86 98 L91 84 Q82 86 79 95 Z" fill="#ffffff" ${linia(2.8)}/><ellipse cx="64" cy="83" rx="23" ry="16" fill="#e8b8a8" ${linia(3.6)}/><ellipse cx="56" cy="82" rx="3.8" ry="6" fill="${K}"/><ellipse cx="72" cy="82" rx="3.8" ry="6" fill="${K}"/><path d="M54 105 Q64 110 74 105" fill="none" ${linia(3)}/>${rumience(34, 94, 76)}
  <path d="M34 40 Q40 8 74 6 Q104 8 112 40 Q108 48 102 44 Q98 28 86 26 Q94 34 94 42 Q64 30 34 40 Z" fill="#8fb8f0" ${linia(3.6)}/><path d="M32 44 Q64 30 96 44" fill="none" ${linia(11)}/><path d="M32 44 Q64 30 96 44" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="108" cy="48" r="7" fill="#ffffff" ${linia(3)}/><g fill="${C.zloto}"><circle cx="58" cy="19" r="3"/><circle cx="76" cy="15" r="3"/><circle cx="92" cy="22" r="2.6"/></g>`;

/** Kto siedzi w nocy na polu (zasadzka.js): jez, dzik, leszy, koza. */
export const NOCNI = Object.freeze({
  jez: obrazek(JEZ),
  dzik: obrazek(DZIK_SZLAFMYCA),
  leszy: obrazek(leszy({ macha: true })),
  koza: obrazek(KAMERDYNER.lize),
});

// ---------- Rzeczy do scen ----------

const wir = (x, y, rx, ry) =>
  `<g transform="translate(${x} ${y}) scale(${rx / 64} ${ry / 64})"><g class="se-wir">${wstaw(wnetrze(WIR_SVG), -64, -64, 1)}</g></g>`;
const rzadek = (y, noc = false) =>
  `<path d="M-6 ${y} Q80 ${y - 5} 160 ${y} T326 ${y} V${y + 13} Q240 ${y + 17} 160 ${y + 13} T-6 ${y + 13} Z" fill="${noc ? "#5a4458" : C.ziemia}" ${linia(2.6)}/>`;
// Oblizana sałatka: błyszczy i ma listek uczesany na bok (40 × 36).
const OBLIZANA = `<path d="M20 34 Q2 32 4 18 Q8 8 18 14 Q22 2 32 8 Q42 14 34 26 Q30 34 20 34 Z" fill="#8fd67a" ${linia(2.8)}/><path d="M12 16 Q20 4 36 12" fill="none" stroke="#4c9a5e" stroke-width="3.4" stroke-linecap="round"/><path d="M11 24 Q16 18 22 20" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path d="M33 26 q5 7 0 10 q-5 -3 0 -10 Z" fill="#a9e4ff" ${linia(2)}/>`;

// Farma: niebo, płot, trawa i rządek ziemi (320 × 168).
const farma = (noc = false) => {
  numer += 1;
  const id = `seFarma${numer}`;
  const [gora, dol, trawa, cien] = noc
    ? [C.noc, "#5b559a", C.nocTrawa, "#355055"]
    : ["#8fd3ff", "#e8f7ff", C.trawa, C.trawaCien];
  const niebo = noc
    ? `<circle cx="272" cy="30" r="15" fill="#fff3c4"/>${iskry(
        [
          [40, 22, 4],
          [96, 12, 3],
          [148, 30, 3.6],
          [214, 16, 3.4],
        ],
        "#fff3c4",
      )}`
    : `<circle cx="284" cy="28" r="15" fill="#ffe98a"/><path d="M24 40 q4 -12 16 -8 q8 -10 18 0 q12 -2 12 8 Z M190 30 q4 -9 13 -6 q7 -8 15 0 q9 -1 9 6 Z" fill="#ffffff" opacity=".9"/>`;
  const plot = [0, 40, 80, 120, 160, 200, 240, 280]
    .map(
      (x) =>
        `<path d="M${x + 8} 96 V66 L${x + 14} 59 L${x + 20} 66 V96 Z" fill="${noc ? "#8a6f86" : "#d9a066"}" ${linia(2.6)}/>`,
    )
    .join("");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gora}"/><stop offset="1" stop-color="${dol}"/></linearGradient></defs><rect width="320" height="168" fill="url(#${id})"/>${niebo}
    <path d="M-4 72 H324 M-4 86 H324" ${linia(8)}/><path d="M-4 72 H324 M-4 86 H324" stroke="${noc ? "#8a6f86" : "#d9a066"}" stroke-width="3.4"/>${plot}
    <path d="M-6 96 Q80 88 160 95 T326 94 V172 H-6 Z" fill="${trawa}" ${linia(3)}/><path d="M30 118 l4 -7 4 7 M250 112 l4 -7 4 7 M150 158 l4 -7 4 7 M296 150 l4 -7 4 7" fill="none" stroke="${cien}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const SMUGA = `<path d="M96 110 L196 34 H312 V166 H190 Z" fill="#fff3a8" opacity=".34"/><ellipse cx="250" cy="152" rx="60" ry="10" fill="#fff3a8" opacity=".5"/>`;
// Tabliczka na grządce Kamerdynera (74 × 60).
const TABLICZKA = `<path d="M37 30 V60" ${linia(9)}/><path d="M37 30 V60" stroke="#a5713f" stroke-width="4"/><rect x="2" y="2" width="70" height="32" rx="5" fill="#d9a066" ${linia(3.2)}/>${napis(37, 16.6, 13, "K.K.")}${napis(37, 29, 9.6, "Do lizania")}`;
// Kawałek tortu marchewkowego na talerzu (64 × 56).
const TORT = `<ellipse cx="32" cy="48" rx="30" ry="7" fill="#ffffff" ${linia(3)}/><path d="M8 24 L46 14 Q58 16 58 26 V42 L8 46 Z" fill="#e8a45a" ${linia(3)}/><path d="M8 24 L46 14 Q58 16 58 26 L8 30 Z" fill="${C.papier}" ${linia(2.8)}/><path d="M8 37 L58 34" stroke="${C.papier}" stroke-width="4"/><path d="M36 15 L31 4 Q38 1 42 6 L42 13 Z" fill="${C.dziob}" ${linia(2.4)}/><path d="M34 4 l-4 -4 M37 3 l1 -5" stroke="#6fae5c" stroke-width="3" stroke-linecap="round"/>`;
// Telegram od Sowy Noir (170 × 100).
const TELEGRAM = `<g transform="rotate(-3 85 50)"><rect x="4" y="4" width="162" height="92" rx="5" fill="#ffe9b0" ${linia(3.4)}/><path d="M4 26 H166" ${linia(2.4)}/>${napis(56, 20.6, 13, "TELEGRAM")}<rect x="132" y="8" width="26" height="15" rx="2" fill="#e0574a" ${linia(2)}/><circle cx="145" cy="15.4" r="4" fill="#ffffff"/>${napis(85, 46, 12, "ZAWSZE WINNY JEST")}${napis(85, 61, 12, "KAMERDYNER STOP")}${napis(85, 76, 10.6, "NAWET ZA DRUGIM RAZEM")}${napis(128, 90, 10, "S. NOIR", C.bordo)}</g>`;

/** Okno Dziupli z gościem (100 × 100): portal nad farmą i Sowiedźmin z odzyskanym ekwipunkiem. */
export function oknoGoscia(sprawa = PRZED) {
  numer += 1;
  const id = `seSowiedzminOkno${numer}`;
  const ma = ekwipunek(sprawa);
  const mina = sprawa.final ? "zadowolona" : ma.garnek ? "zdziwiona" : "hu";
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs><circle cx="50" cy="50" r="48" fill="#8a5a3b" ${linia(3)}/>
    <g clip-path="url(#${id})">${wstaw(farma(), -60, 0, 0.62)}${sprawa.final ? "" : wir(28, 44, 17, 24)}</g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#c98d5e" stroke-width="3.4"/><circle cx="50" cy="50" r="41.8" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="#c98d5e" ${linia(2.6)}/>${wstaw(sowiedzmin(mina, "dol", ma), 28, 25, 0.52)}`,
    100,
    100,
  );
}
/** Od czego zależy okno: silnik/dziupla.js rysuje je od nowa, gdy to się zmieni. */
export function stanOkna(sprawa) {
  const { garnek, stalowy, srebrny } = ekwipunek(sprawa);
  return [garnek, stalowy, srebrny, Boolean(sprawa.final)].join("|");
}

// ---------- Sceny rozmów (320 × 168) ----------

const SCENY = {
  // Zlecenie: czkający portal, garnek na głowie, zgubione rzeczy, eliksiry.
  portal: () =>
    `${farma()}${wir(82, 82, 46, 62)}${iskry(
      [
        [22, 34, 7],
        [140, 40, 6],
        [136, 128, 6],
      ],
      C.zloto,
    )}${wstaw(sowiedzmin("zdziwiona", "gora", SAM_GARNEK), 158, 34, 1)}`,
  garnek: () =>
    `${farma()}${wir(56, 86, 32, 48)}${wstaw(sowiedzmin("hu", "dol", SAM_GARNEK), 110, 20, 1.14)}<g transform="translate(262 122) rotate(18)"><path d="M4 0 H22 V20 Q24 24 34 25 Q42 27 40 36 H4 Z" fill="#8a5a3b" ${linia(3)}/><path d="M4 32 H40" ${linia(2.4)}/></g>`,
  zguby: () =>
    `${farma()}${wstaw(sowiedzmin("zdziwiona", "gest", SAM_GARNEK), 14, 32, 1)}<g opacity=".97"><path d="M150 14 H298 Q312 14 312 28 V120 Q312 134 298 134 H168 L142 146 L150 126 Q138 124 138 112 V28 Q138 14 150 14 Z" fill="#ffffff" ${linia(3.4)}/></g>
    ${wstaw(rzecz("stalowy"), 146, 20, 0.8)}${wstaw(rzecz("srebrny"), 198, 20, 0.8)}${wstaw(rzecz("ksiega"), 254, 24, 0.74)}${wstaw(rzecz("konik"), 166, 74, 0.84)}${wstaw(rzecz("wzrok"), 226, 76, 0.42)}${wstaw(rzecz("krok"), 250, 92, 0.42)}${wstaw(rzecz("czujka"), 274, 76, 0.42)}`,
  // Druga część: oblizane grządki.
  grzadki: () =>
    `${farma()}${rzadek(118)}${rzadek(144)}${wstaw(OBLIZANA, 176, 84, 1)}${wstaw(OBLIZANA, 230, 86, 1)}${wstaw(OBLIZANA, 206, 112, 1.05)}${wstaw(OBLIZANA, 266, 112, 1)}${iskry(
      [
        [214, 86, 6],
        [252, 110, 5],
        [300, 104, 5],
      ],
    )}${wstaw(sowiedzmin("zdziwiona", "gest"), 30, 28, 1)}`,
  amulet: () =>
    `${farma()}<circle cx="232" cy="82" r="58" fill="#fff6d8" opacity=".8"/>${iskry(
      [
        [172, 44, 8],
        [292, 58, 7],
        [286, 124, 7],
        [180, 122, 6],
      ],
      C.zloto,
    )}
    <path d="M196 22 Q204 52 224 56 M268 22 Q260 52 240 56" fill="none" ${linia(6)}/><path d="M196 22 Q204 52 224 56 M268 22 Q260 52 240 56" fill="none" stroke="#dfe6f5" stroke-width="2.6"/>
    <path d="M206 72 L202 48 L220 58 H244 L262 48 L258 72 C268 92 252 116 232 116 C212 116 196 92 206 72 Z" fill="#dfe6f5" ${linia(4)}/><circle cx="221" cy="78" r="9" fill="${C.zloto}" ${linia(3)}/><circle cx="243" cy="78" r="9" fill="${C.zloto}" ${linia(3)}/><circle cx="221" cy="79" r="4" fill="${K}"/><circle cx="243" cy="79" r="4" fill="${K}"/><path d="M227 90 H237 L232 99 Z" fill="${C.dziob}" ${linia(2.4)}/>${wstaw(sowiedzmin("hu", "gest"), 22, 32, 1)}`,
  // Finał w Dziupli.
  przylapana: () =>
    `${farma(true)}${rzadek(128, true)}${SMUGA}${wstaw(KAMERDYNER.lize, 186, 24, 1.02)}${wstaw(sowiedzmin("zdziwiona", "gest"), 22, 44, 0.86)}`,
  film: () =>
    `${farma(true)}${rzadek(128, true)}${SMUGA}${wstaw(leszy(), 4, 44, 0.86)}${wstaw(KAMERDYNER.stoi, 184, 26, 1)}`,
  tort: () =>
    `${farma(true)}<path d="M150 134 H314 V172 H150 Z" fill="#c98d5e" ${linia(3.4)}/><path d="M150 144 H314" stroke="#a5713f" stroke-width="3"/>${wstaw(TORT, 158, 84, 1.1)}${wstaw(TORT, 234, 84, 1.1)}<g transform="translate(150 6) rotate(52 32 32) scale(1.3)"><path d="M27.4 21 H36.6 V52 L32 57 L27.4 52 Z" fill="#eef6ff" ${linia(2.8)}/><path d="M32 24 V50" stroke="#a9d4ff" stroke-width="2.6" stroke-linecap="round"/><rect x="20" y="16.6" width="24" height="6" rx="3" fill="#eef3ff" ${linia(2.6)}/><rect x="28.6" y="5.6" width="6.8" height="12" rx="2" fill="#4d6fb0" ${linia(2.4)}/></g>${wstaw(sowiedzmin("zadowolona", "gest", { garnek: false, stalowy: true, srebrny: false }), 24, 30, 1.02)}${iskra(216, 30, 7, "#fff3a8")}`,
  leszy: () =>
    `${farma(true)}${rzadek(136, true)}${wstaw(leszy({ macha: true }), 96, 4, 1.2)}<g fill="#fff3a8"><circle cx="40" cy="70" r="3"/><circle cx="268" cy="62" r="3"/><circle cx="284" cy="108" r="2.6"/><circle cx="60" cy="118" r="2.6"/></g>`,
  telegram: () => `${farma()}${wstaw(TELEGRAM, 136, 24, 1.04)}${wstaw(sowiedzmin("hu", "gest"), 8, 34, 0.96)}`,
  grzadka: () =>
    `${farma()}${rzadek(136)}${wstaw(KAMERDYNER.szczesliwa, 40, 18, 1.04)}${wstaw(GLOWKA, 14, 112, 0.8)}${wstaw(GLOWKA, 132, 112, 0.8)}${wstaw(TABLICZKA, 182, 58, 1.5)}${iskry(
      [
        [172, 34, 6],
        [304, 44, 6],
      ],
      C.zloto,
    )}`,
  nagroda: () =>
    `${farma()}${rzadek(132)}${wstaw(leszy({ macha: true }), 164, 8, 1.12)}${wstaw(sowiedzmin("zadowolona", "gest"), 22, 32, 1)}${wstaw(OBLIZANA, 270, 106, 0.9)}${iskry(
      [
        [160, 30, 7],
        [306, 36, 6],
      ],
      C.zloto,
    )}`,
};

/** Scena rozmowy: portal, garnek, zguby, grzadki, amulet, przylapana, film, tort, leszy, telegram, grzadka, nagroda. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.garnek)(), 320, 168);

/** Sowiedźmin w pełnym ekwipunku (np. nagroda na liście). */
export const portret = (mina) => obrazek(sowiedzmin(mina));
/** Sowiedźmin przy portalu na Farmie: tyle ekwipunku, ile już znalazł (kadr wyższy, żeby zmieścił się garnek). */
export function przyPortalu(sprawa = PRZED) {
  const ma = ekwipunek(sprawa);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -14 140 140" width="140" height="140" aria-hidden="true" focusable="false">${sowiedzmin(ma.garnek ? "zdziwiona" : "hu", "dol", ma)}</svg>`;
}

const klatka = (tresc) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">${tresc}</svg>`;
/** Co wylatuje z portalu na Farmie w pierwszej scenie: garnek, but i Sowiedźmin (jeszcze bez garnka). */
export const WYPADA = Object.freeze({
  garnek: klatka(`<g transform="translate(0 40)">${GARNEK}</g>`),
  but: klatka(
    `<g transform="translate(26 30) scale(1.8)"><path d="M4 0 H22 V20 Q24 24 34 25 Q42 27 40 36 H4 Z" fill="#8a5a3b" ${linia(3)}/><path d="M4 32 H40" ${linia(2.4)}/></g>`,
  ),
  gosc: klatka(sowiedzmin("zdziwiona", "gora", { garnek: false, stalowy: false, srebrny: false })),
});

// ---------- Wyrok w finale (128 × 128) ----------

const WIEZA = `<path d="M28 122 V46 H100 V122 Z" fill="#b9bfd0" ${linia(4)}/><path d="M22 46 V26 H38 V36 H54 V26 H74 V36 H90 V26 H106 V46 Z" fill="#cfd6e6" ${linia(4)}/><path d="M36 60 H52 M62 72 H78 M38 86 H50 M74 100 H92 M40 108 H54" stroke="#8f97ac" stroke-width="3.4" stroke-linecap="round"/><path d="M52 122 V102 Q64 88 76 102 V122 Z" fill="#8a5a3b" ${linia(3.4)}/><path d="M54 70 Q54 56 64 56 Q74 56 74 70 V82 H54 Z" fill="${K}"/><path d="M60 58 V82 M68 58 V82" stroke="#cfd6e6" stroke-width="3"/><path d="M64 26 V6 L86 12 L64 18" fill="#e0574a" ${linia(3)}/>`;
const ZAKAZ = `<circle cx="64" cy="64" r="52" fill="#ffffff" ${linia(4)}/>${wstaw(GLOWKA, 26, 28, 1.58)}<circle cx="64" cy="64" r="46" fill="none" stroke="#e0574a" stroke-width="11"/><path d="M32 32 L96 96" stroke="#e0574a" stroke-width="11"/><circle cx="64" cy="64" r="52" fill="none" ${linia(4)}/>`;
const GRZADKA = `<path d="M8 92 Q64 80 120 92 V116 Q64 126 8 116 Z" fill="${C.ziemia}" ${linia(4)}/>${wstaw(GLOWKA, 8, 66, 0.86)}${wstaw(GLOWKA, 80, 66, 0.86)}${wstaw(TABLICZKA, 22, 12, 1.14)}`;

/** Wyroki do wyboru (identyfikatory z `fabula.wyrok.wybor`). */
export const WYROKI = Object.freeze({
  wieza: obrazek(WIEZA),
  zakaz: obrazek(ZAKAZ),
  grzadka: obrazek(GRZADKA),
});

// ---------- Lista zadań i pieczątka ----------

/** Obrazek zadania (identyfikatory z event.js, 64 × 64); sałata na przynętę nie jest zadaniem. */
export const DOWODY = Object.freeze(
  Object.fromEntries(
    Object.keys(RZECZY)
      .filter((id) => id !== "salata")
      .map((id) => [id, obrazek(rzecz(id), 64, 64)]),
  ),
);

/** Pieczątka jak lak z głową sowy „Hu. Rozwiązane”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 278 : 240;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><path d="M30 12 H${szerokosc - 12} L${szerokosc - 22} 30 L${szerokosc - 12} 48 H30 Z" fill="${C.papier}" ${linia(3.2)}/><path d="M56 18 H${szerokosc - 26} M56 42 H${szerokosc - 26}" stroke="${C.zloto}" stroke-width="2.6"/>
      <circle cx="30" cy="30" r="22" fill="${C.bordo}" ${linia(3.4)}/><path d="M19 25 L17 15 L25 19 H35 L43 15 L41 25 C45 36 38 43 30 43 C22 43 15 36 19 25 Z" fill="#c4506c" ${linia(2.4)}/><circle cx="25" cy="28" r="4.4" fill="${C.zloto}" ${linia(1.8)}/><circle cx="35" cy="28" r="4.4" fill="${C.zloto}" ${linia(1.8)}/><path d="M27.6 34 H32.4 L30 38 Z" fill="${C.dziob}"/>
      ${napis((szerokosc + 42) / 2, 36, 18, `HU. ROZWIĄZANE${ile > 1 ? ` ×${ile}` : ""}`)}</g>`,
    szerokosc,
    60,
  );
}
