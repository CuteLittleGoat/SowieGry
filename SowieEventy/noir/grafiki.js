// Event „Kto liże cukierki?” — rysunki SVG do Dziupli i Teczki sprawy (Analiza 15, rozdz. 10): Sowa Noir, okno
// z deszczem, sceny rozmów, podejrzani, dowody, pieczątka. Styl czarno-białego kina: same szarości (narysowane, bez
// filtra CSS), kontur jak w całym Sowim Świecie, a złoto tylko tam, gdzie gracz ma spojrzeć. Lupa jest w event.js,
// bo potrzebują jej także gry.
import { NOIR_BODY_SVG } from "../../shared/world/species.js";

const K = "#3b2f4a";
const S = Object.freeze({
  noc: "#2f2b38",
  ciemny: "#4a4554",
  grafit: "#565161",
  sredni: "#87828f",
  jasny: "#b5b1bd",
  mgla: "#dcd9e1",
  papier: "#f4f2f6",
  zloto: "#ffc933",
});

let numer = 0;
// Wnętrze gotowego rysunku SVG (bez znacznika <svg>), żeby wstawić je do większej sceny.
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(NOIR_BODY_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala}${dodatek})">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;

// ---------- Sowa Noir (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  // Przymknięte powieki — mina detektywa.
  zwykla: `<circle cx="46" cy="57" r="14" fill="#fff"/><circle cx="82" cy="57" r="14" fill="#fff"/>
    <circle cx="47" cy="60" r="8.5" fill="${K}"/><circle cx="83" cy="60" r="8.5" fill="${K}"/>
    <circle cx="50" cy="57.5" r="2.8" fill="#fff"/><circle cx="86" cy="57.5" r="2.8" fill="#fff"/>
    <path d="M32 55 A14 14 0 0 1 60 55 Q46 50 32 55 Z M68 55 A14 14 0 0 1 96 55 Q82 50 68 55 Z" fill="${S.sredni}"/>
    <path d="M32 55 Q46 50 60 55 M68 55 Q82 50 96 55" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="46" cy="57" r="14" fill="none" stroke="${K}" stroke-width="4"/>
    <circle cx="82" cy="57" r="14" fill="none" stroke="${K}" stroke-width="4"/>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14.5"/><circle cx="82" cy="57" r="14.5"/></g>
    <circle cx="47" cy="57" r="6.4" fill="${K}"/><circle cx="83" cy="57" r="6.4" fill="${K}"/>
    <circle cx="49.4" cy="54.6" r="2.2" fill="#fff"/><circle cx="85.4" cy="54.6" r="2.2" fill="#fff"/>`,
  zadowolona: `<path d="M35 61 Q46 47 57 61 M71 61 Q82 47 93 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};

/** Sowa Noir w pozie „stoi”; mina: zwykla, zdziwiona, zadowolona. */
const sowaNoir = (mina = "zwykla") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z" fill="${S.jasny}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="${S.jasny}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
  ${TULOW}
  <path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" fill="${S.grafit}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" fill="${S.grafit}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  ${OCZY[mina] || OCZY.zwykla}`;

// Krople deszczu w prostokącie: dwa rzędy pasków, z których drugi leży o wysokość niżej (pętla animacji w eventy.css).
function deszcz(x, y, szerokosc, wysokosc, liczba) {
  const kreski = [];
  for (let i = 0; i < liczba; i += 1) {
    const kx = x + ((i * 37 + 11) % 100) * (szerokosc / 100);
    const ky = y + ((i * 61) % 100) * (wysokosc / 100);
    kreski.push(`M${kx.toFixed(1)} ${ky.toFixed(1)} l-1.6 7`);
    kreski.push(`M${kx.toFixed(1)} ${(ky - wysokosc).toFixed(1)} l-1.6 7`);
  }
  return `<path class="se-deszcz" style="--se-spadek:${wysokosc}px" d="${kreski.join(" ")}" fill="none" stroke="${S.jasny}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
}

/** Okno Dziupli z gościem (100 × 100, na wierzchu okna gracza): noc, księżyc, deszcz, żaluzja, Sowa Noir na parapecie. */
export function oknoGoscia() {
  numer += 1;
  const id = `seOkno${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="${S.ciemny}" stroke="${K}" stroke-width="3"/>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="${S.grafit}"/>
      <circle cx="78" cy="28" r="12" fill="${S.mgla}"/><circle cx="74" cy="25" r="2.4" fill="${S.jasny}"/><circle cx="81" cy="32" r="1.7" fill="${S.jasny}"/>
      <path d="M0 78 H14 V62 H28 V72 H40 V100 H0 Z M66 100 V66 H80 V58 H100 V100 Z" fill="${S.ciemny}"/>
      <path d="M18 67 h4 v4 h-4 Z M84 64 h4 v4 h-4 Z M71 72 h4 v4 h-4 Z" fill="${S.mgla}"/>
      ${deszcz(4, 0, 100, 100, 26)}
      <path d="M4 10 H96 V15 H4 Z M4 18 H96 V22 H4 Z" fill="${S.jasny}" stroke="${K}" stroke-width="1.2"/>
    </g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="${S.sredni}" stroke-width="5"/>
    <circle cx="50" cy="50" r="41.4" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="${S.jasny}" stroke="${K}" stroke-width="2.6"/>
    ${wstaw(sowaNoir(), 11, 13, 0.62)}`,
    100,
    100,
  );
}

// ---------- Koza Kamerdyner i pozostali podejrzani (128 × 128) ----------

const LIZAK = (x, y, kolor = S.mgla) => `
  <path d="M${x} ${y} v17" stroke="${K}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x} ${y} v17" stroke="${S.papier}" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="${x}" cy="${y}" r="7.5" fill="${kolor}" stroke="${K}" stroke-width="2.6"/>
  <path d="M${x - 3.6} ${y + 1} a3.8 3.8 0 1 1 5.2 3" fill="none" stroke="${S.sredni}" stroke-width="2" stroke-linecap="round"/>`;

// Głowa kozy z przodu; `oczy` i `pysk` zależą od pozy.
const glowaKozy = (oczy, pysk) => `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round">
    <path d="M51 27 C41 22 37 11 42 2 C46 10 53 14 59 22 Z" fill="${S.sredni}"/>
    <path d="M77 27 C87 22 91 11 86 2 C82 10 75 14 69 22 Z" fill="${S.sredni}"/>
    <path d="M42 41 C29 33 18 36 14 45 C22 53 35 53 43 49 Z" fill="${S.mgla}"/>
    <path d="M86 41 C99 33 110 36 114 45 C106 53 93 53 85 49 Z" fill="${S.mgla}"/>
    <path d="M64 19 C82 19 91 32 89 47 C87 62 77 71 64 71 C51 71 41 62 39 47 C37 32 46 19 64 19 Z" fill="${S.papier}"/>
  </g>
  <path d="M55 21 Q58 30 63 27 Q66 33 72 22 Q64 16 55 21 Z" fill="${S.mgla}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="64" cy="58" rx="14.5" ry="9.5" fill="${S.mgla}"/>
  <path d="M59.5 54 l1.6 2 M68.5 54 l-1.6 2" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="46.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/><ellipse cx="81.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/>
  ${oczy}${pysk}`;

// Frak, gors i muszka; ręce rysuje poza.
const FRAK = `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round">
    <path d="M50 112 V122 H60 V112 Z M68 112 V122 H78 V112 Z" fill="${S.noc}"/>
    <path d="M43 78 C35 88 33 104 37 116 H91 C95 104 93 88 85 78 Q64 69 43 78 Z" fill="${S.grafit}"/>
    <path d="M52 76 L64 108 L76 76 Q64 71 52 76 Z" fill="${S.papier}" stroke-width="3"/>
  </g>
  <circle cx="64" cy="93" r="1.9" fill="${K}"/><circle cx="64" cy="100" r="1.9" fill="${K}"/>
  <path d="M58 70 Q64 84 70 70 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M64 83 L50 76 V90 Z M64 83 L78 76 V90 Z" fill="${S.noc}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="64" cy="83" r="3.4" fill="${S.ciemny}" stroke="${K}" stroke-width="2"/>`;

const reka = (d) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${S.grafit}" stroke-width="7" stroke-linecap="round"/>`;
const rekawiczka = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="6.6" fill="#ffffff" stroke="${K}" stroke-width="3"/><path d="M${x - 2} ${y + 1} v3 M${x + 2} ${y + 1} v3" stroke="${S.jasny}" stroke-width="1.6" stroke-linecap="round"/>`;
const raciczka = (x, y) =>
  `<circle cx="${x}" cy="${y - 2}" r="6" fill="${S.papier}" stroke="${K}" stroke-width="3"/><path d="M${x - 6} ${y + 1} h12 l-1 6 h-4 l-1 -3 l-1 3 h-4 Z" fill="${S.noc}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;

const CUKIERNICA = `
  ${LIZAK(100, 52)}${LIZAK(112, 57, S.papier)}
  <path d="M89 66 H121 C121 78 114 82 105 82 C96 82 89 78 89 66 Z" fill="${S.mgla}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M95 71 Q96 76 100 78" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="105" cy="85" rx="21" ry="4.6" fill="${S.jasny}" stroke="${K}" stroke-width="3"/>`;

const oczyKozy = (dx, r = 5.4) => `
  <circle cx="53" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="75" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/>
  <circle cx="${53 + dx}" cy="44.6" r="${r}" fill="${K}"/><circle cx="${75 + dx}" cy="44.6" r="${r}" fill="${K}"/>
  <circle cx="${54.8 + dx}" cy="42.4" r="1.9" fill="#fff"/><circle cx="${76.8 + dx}" cy="42.4" r="1.9" fill="#fff"/>`;

/** Koza Kamerdyner: stoi (niewinna mina), przylapana (z lizakiem przy języku), sloik (szczęśliwa, z własnym słoikiem). */
const KAMERDYNER = {
  stoi: `${reka("M42 86 Q31 94 34 106")}${raciczka(34, 109)}${FRAK}${reka("M86 86 Q95 95 103 91")}${CUKIERNICA}${rekawiczka(103, 92)}
    ${glowaKozy(oczyKozy(-2.6), `<path d="M59 63.5 Q64 65.5 69 63.5" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`)}`,
  przylapana: `${FRAK}${reka("M86 86 Q97 92 101 104")}${rekawiczka(101, 107)}
    ${glowaKozy(
      `${oczyKozy(0, 3.6)}<path d="M45 32 Q51 28 57 31 M71 31 Q77 28 83 32" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
      `<path d="M57 62 Q64 66 71 62 L69 70 Q64 81 59 70 Z" fill="${S.sredni}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M64 65 V72" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`,
    )}
    ${LIZAK(50, 78)}${reka("M42 90 Q34 104 47 99")}${raciczka(50, 98)}
    <path d="M98 14 q6 8 0 12 q-6 -4 0 -12 Z M108 25 q5 7 0 10 q-5 -3 0 -10 Z" fill="${S.papier}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`,
  sloik: `${FRAK}
    ${glowaKozy(
      `<path d="M46 46 Q53 37 60 46 M68 46 Q75 37 82 46" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      `<path d="M57 61 Q64 69 71 61" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
    )}
    ${LIZAK(53, 82)}${LIZAK(75, 82)}${LIZAK(64, 78, S.papier)}
    <path d="M45 90 H83 Q88 96 87 108 Q86 121 80 122 H48 Q42 121 41 108 Q40 96 45 90 Z" fill="${S.papier}" fill-opacity=".92" stroke="${K}" stroke-width="3.6" stroke-linejoin="round"/>
    <rect x="43" y="86" width="42" height="7" rx="3" fill="${S.zloto}" stroke="${K}" stroke-width="2.8"/>
    <rect x="50" y="99" width="28" height="15" rx="3" fill="#ffffff" stroke="${K}" stroke-width="2.2"/>
    <text x="64" y="111" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" fill="${K}">K.K.</text>
    ${reka("M42 84 Q30 96 41 106")}${rekawiczka(43, 107)}${reka("M86 84 Q98 96 87 106")}${rekawiczka(85, 107)}`,
};

const DZIK = `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round">
    <path d="M34 40 C20 30 18 18 24 10 C36 12 46 22 48 30 Z" fill="${S.grafit}"/>
    <path d="M94 40 C108 30 110 18 104 10 C92 12 82 22 80 30 Z" fill="${S.grafit}"/>
    <path d="M44 24 L48 12 L55 20 L60 8 L66 19 L73 9 L77 20 L84 14 L86 28 Z" fill="${S.noc}"/>
    <path d="M64 22 C92 22 110 42 110 72 C110 102 90 118 64 118 C38 118 18 102 18 72 C18 42 36 22 64 22 Z" fill="${S.sredni}"/>
  </g>
  <path d="M31 24 Q34 18 28 16 Q26 21 31 24 Z M97 24 Q94 18 100 16 Q102 21 97 24 Z" fill="${S.jasny}"/>
  <path d="M34 106 Q64 122 94 106 Q86 92 64 92 Q42 92 34 106 Z" fill="${S.jasny}"/>
  <g fill="#fff" stroke="${K}" stroke-width="3.4"><circle cx="45" cy="56" r="10"/><circle cx="83" cy="56" r="10"/></g>
  <circle cx="47" cy="57" r="6" fill="${K}"/><circle cx="81" cy="57" r="6" fill="${K}"/>
  <circle cx="49" cy="54.6" r="2.1" fill="#fff"/><circle cx="83" cy="54.6" r="2.1" fill="#fff"/>
  <path d="M34 43 L54 47 M94 43 L74 47" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M40 98 L35 82 Q44 84 48 94 Z M88 98 L93 82 Q84 84 80 94 Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="64" cy="83" rx="25" ry="18" fill="${S.mgla}" stroke="${K}" stroke-width="4"/>
  <ellipse cx="55" cy="81" rx="4.4" ry="7" fill="${K}"/><ellipse cx="73" cy="81" rx="4.4" ry="7" fill="${K}"/>
  <path d="M42 77 Q45 70 52 68" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="M52 107 Q64 113 76 107" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>`;

const DYMEK = `
  <path d="M30 12 H98 Q120 12 120 34 V72 Q120 94 98 94 H46 L24 120 L28 94 Q8 94 8 72 V34 Q8 12 30 12 Z" fill="${S.grafit}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="16" y="20" width="96" height="66" rx="16" fill="${S.papier}"/>
  <path d="M38 31 L55 37 M90 31 L73 37" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="49" cy="45" r="5" fill="${K}"/><circle cx="79" cy="45" r="5" fill="${K}"/>
  <text x="64" y="76" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="24" fill="${K}">Pracu!</text>`;

/** Rysunki podejrzanych (identyfikatory z fabula.js). */
export const PODEJRZANI = Object.freeze({
  dzik: obrazek(DZIK),
  dymek: obrazek(DYMEK),
  kamerdyner: obrazek(KAMERDYNER.stoi),
});

// ---------- Sceny rozmów (320 × 168): gabinet Sowy Noir ----------

// Ściana, okno z żaluzją i deszczem, smugi światła na ścianie i lampa.
function gabinet() {
  numer += 1;
  const id = `seScena${numer}`;
  const listwy = [28, 38, 48, 58, 68, 78].map((y) => `M16 ${y} H92`).join(" ");
  return `<defs><clipPath id="${id}"><rect x="16" y="20" width="76" height="68" rx="4"/></clipPath></defs>
    <rect width="320" height="168" fill="${S.ciemny}"/>
    <path d="M112 34 L300 6 V14 L112 42 Z M112 52 L300 26 V34 L112 60 Z M112 70 L300 46 V54 L112 78 Z M112 88 L300 66 V74 L112 96 Z" fill="${S.sredni}" opacity=".32"/>
    <rect x="12" y="16" width="84" height="76" rx="6" fill="${S.sredni}" stroke="${K}" stroke-width="3"/>
    <g clip-path="url(#${id})"><rect x="16" y="20" width="76" height="68" fill="${S.noc}"/><circle cx="72" cy="38" r="10" fill="${S.mgla}"/>${deszcz(16, 20, 78, 68, 26)}</g>
    <path d="${listwy}" stroke="${S.jasny}" stroke-width="3.4" opacity=".9"/>
    <rect x="16" y="20" width="76" height="68" rx="4" fill="none" stroke="${K}" stroke-width="2.4"/>`;
}

const BIURKO = `<rect x="-4" y="140" width="328" height="34" fill="${S.grafit}" stroke="${K}" stroke-width="3.4"/><path d="M0 146 H320" stroke="${S.sredni}" stroke-width="2.6"/>`;
const LAMPA = `
  <path d="M250 60 L206 140 H306 L278 60 Z" fill="${S.papier}" opacity=".16"/>
  <path d="M296 140 V96 L272 66" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M296 140 V96 L272 66" fill="none" stroke="${S.jasny}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M246 66 Q250 46 270 48 L284 58 Q276 68 246 66 Z" fill="${S.jasny}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="282" y="136" width="28" height="7" rx="3.5" fill="${S.jasny}" stroke="${K}" stroke-width="2.6"/>`;
const MOKRE_CUKIERKI = `
  <path d="M236 120 l9 -5 v16 l-9 -5 Z M262 120 l-9 -5 v16 l9 -5 Z" fill="${S.jasny}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="249" cy="123" r="7.4" fill="${S.papier}" stroke="${K}" stroke-width="2.6"/><circle cx="240" cy="115" r="7" fill="${S.mgla}" stroke="${K}" stroke-width="2.4"/><circle cx="259" cy="115" r="7" fill="${S.jasny}" stroke="${K}" stroke-width="2.4"/>
  <path d="M230 121 H268 C268 135 260 140 249 140 C238 140 230 135 230 121 Z" fill="${S.mgla}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M272 112 q4 6 0 9 q-4 -3 0 -9 Z M226 108 q4 6 0 9 q-4 -3 0 -9 Z" fill="${S.papier}" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`;
const REFLEKTOR = (x) =>
  `<path d="M${x - 20} 0 L${x - 58} 152 H${x + 58} L${x + 20} 0 Z" fill="${S.papier}" opacity=".2"/><ellipse cx="${x}" cy="152" rx="58" ry="8" fill="${S.papier}" opacity=".3"/>`;

const SCENY = {
  zlecenie: () => `${gabinet()}${LAMPA}${wstaw(sowaNoir(), 108, 22, 0.98)}${BIURKO}${MOKRE_CUKIERKI}`,
  przylapana: () =>
    `${gabinet()}${REFLEKTOR(222)}<rect x="-4" y="152" width="328" height="20" fill="${S.grafit}" stroke="${K}" stroke-width="3"/>${wstaw(sowaNoir("zdziwiona"), 42, 58, 0.78)}${wstaw(KAMERDYNER.przylapana, 156, 22, 1.06)}`,
  werdykt: () =>
    `${gabinet()}${LAMPA}<rect x="-4" y="152" width="328" height="20" fill="${S.grafit}" stroke="${K}" stroke-width="3"/>${wstaw(KAMERDYNER.stoi, 196, 58, 0.78)}${wstaw(sowaNoir(), 74, 22, 1.08)}`,
  zgoda: () =>
    `${gabinet()}${REFLEKTOR(222)}<rect x="-4" y="152" width="328" height="20" fill="${S.grafit}" stroke="${K}" stroke-width="3"/>${wstaw(sowaNoir("zadowolona"), 42, 52, 0.84)}${wstaw(KAMERDYNER.sloik, 156, 22, 1.06)}`,
};

/** Scena rozmowy: zlecenie, przylapana, werdykt, zgoda. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.zlecenie)(), 320, 168);

/** Popiersie Sowy Noir (np. nagroda w Teczce). */
export const portret = (mina) => obrazek(sowaNoir(mina));

// ---------- Dowody (64 × 64) i pieczątka ----------

const dowod = (tresc) => obrazek(tresc, 64, 64);

/** Rysunki dowodów (identyfikatory wskazówek z event.js). */
export const DOWODY = Object.freeze({
  papierek: dowod(`<g stroke="${K}" stroke-width="3" stroke-linejoin="round">
      <path d="M18 24 L5 15 L8 27 L3 34 L9 40 L6 51 L19 42 Z M46 24 L59 15 L56 27 L61 34 L55 40 L58 51 L45 42 Z" fill="${S.jasny}"/>
      <path d="M18 20 Q32 14 46 20 Q50 33 46 46 Q32 52 18 46 Q14 33 18 20 Z" fill="${S.papier}"/></g>
    <path d="M27 27 q4 1 4 7 q0 7 -4 8 q-4 -2 -4 -8 q0 -6 4 -7 Z M37 27 q4 1 4 7 q0 7 -4 8 q-4 -2 -4 -8 q0 -6 4 -7 Z" fill="${S.grafit}"/>`),
  dziki:
    dowod(`<path d="M8 8 H50 Q58 8 58 16 V34 Q58 42 50 42 H26 L14 54 L15 42 H12 Q6 42 6 34 V14 Q6 8 12 8 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="32" cy="25" rx="16" ry="11.5" fill="${S.jasny}" stroke="${K}" stroke-width="3"/><ellipse cx="26" cy="24" rx="2.8" ry="4.4" fill="${K}"/><ellipse cx="38" cy="24" rx="2.8" ry="4.4" fill="${K}"/>`),
  rekawiczka:
    dowod(`<path d="M18 40 V20 Q18 15 22 15 Q26 15 26 20 V12 Q26 7 30.5 7 Q35 7 35 12 V19 V14 Q35 10 39 10 Q43 10 43 14 V32 Q48 25 52 28 Q56 31 51 38 L43 47 Q40 50 34 50 H28 Q18 50 18 40 Z" fill="#ffffff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M26 20 V30 M35 19 V30" stroke="${S.jasny}" stroke-width="2.2" stroke-linecap="round"/><rect x="21" y="48" width="25" height="9" rx="3.5" fill="${S.mgla}" stroke="${K}" stroke-width="3"/>
    <path d="M20 36 q5 -3 8 1 q3 5 8 2 v6 q-3 5 -8 5 q-8 0 -8 -8 Z" fill="${S.jasny}" opacity=".85"/>`),
  siersc:
    dowod(`<path d="M32 12 C38 6 45 9 44 16 C52 14 57 21 52 27 C59 31 57 41 49 41 C50 49 42 54 36 49 C32 56 22 55 21 47 C12 49 6 41 12 35 C4 31 7 20 16 21 C14 12 25 7 32 12 Z" fill="#ffffff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 26 q7 -7 13 0 q-6 6 -11 3 M34 36 q8 -6 12 -1 M20 38 q6 5 11 0" fill="none" stroke="${S.jasny}" stroke-width="2.8" stroke-linecap="round"/>`),
  mlask:
    dowod(`<path d="M10 9 H54 Q60 9 60 15 V37 Q60 43 54 43 H40 L48 55 L30 43 H10 Q4 43 4 37 V15 Q4 9 10 9 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 20 Q32 14 47 20 Q46 31 32 32 Q18 31 17 20 Z" fill="${S.grafit}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M27 26 Q32 23 37 26 V33 Q36 39 32 39 Q28 39 27 33 Z" fill="${S.jasny}" stroke="${K}" stroke-width="2.4"/><path d="M32 27 V33" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`),
  truskawka:
    dowod(`<path d="M32 20 C44 12 57 20 54 33 C52 46 40 56 32 59 C24 56 12 46 10 33 C7 20 20 12 32 20 Z" fill="${S.sredni}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M32 20 L22 12 L29 11 L32 4 L36 11 L43 12 Z" fill="${S.grafit}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M24 26 Q33 22 40 28 Q37 42 29 51 Q21 46 19 37 Z" fill="${S.mgla}" opacity=".9"/><path d="M26 30 q5 -3 9 1 M24 36 q5 -3 9 1 M25 42 q4 -3 7 1" fill="none" stroke="${S.sredni}" stroke-width="2" stroke-linecap="round"/>
    <path d="M44 27 v3 M47 35 v3 M42 42 v3 M15 29 v3" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`),
  paragon:
    dowod(`<path d="M15 5 H49 V58 L43.3 53 L37.7 58 L32 53 L26.3 58 L20.7 53 L15 58 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="25" cy="15" r="4" fill="${S.jasny}" stroke="${K}" stroke-width="2"/><path d="M25 19 v6" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><path d="M33 14 H43 M33 20 H43 M21 30 H43" stroke="${S.sredni}" stroke-width="2.6" stroke-linecap="round"/>
    <text x="32" y="46" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="14" fill="${K}">K.K.</text>`),
});

/** Pieczątka „Rozwiązane”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 200 : 164;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><rect x="8" y="12" width="${szerokosc - 16}" height="36" rx="7" fill="none" stroke="${K}" stroke-width="7"/>
      <rect x="8" y="12" width="${szerokosc - 16}" height="36" rx="7" fill="${S.papier}" stroke="${S.zloto}" stroke-width="3.2"/>
      <text x="${szerokosc / 2}" y="36.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="18" letter-spacing="1" fill="${K}">ROZWIĄZANE${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    60,
  );
}
