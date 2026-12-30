// Gatunki sów (Analiza 2, rozdz. 2.2; Analiza 3, E9c — Sowi Butik): tylko kosmetyka, bez wpływu na rozgrywkę.
// Każdy gatunek to inna paleta tych samych części SVG sowy (assets/svg/sowa/) — kolory podmienia atlas przed
// rasteryzacją (`atlas.setTransform(speciesTransform(id))`). Kontur #3b2f4a, oczy i różowe policzki zostają.

// Kolory Sówki w plikach sowa/*.svg (cialo, skrzydla, stopy): klucz palety → kolor oryginalny.
export const OWL_PALETTE = Object.freeze({
  dark: "#8a5a3b", // uszka i lotki skrzydeł
  body: "#b07a52", // tułów i skrzydła
  face: "#e2b98f", // tarcza twarzy i wzorek na brzuszku
  belly: "#f3e3c8", // brzuszek
  beak: "#f59e3b", // dziobek i stopy
});

export const SPECIES = Object.freeze([
  { id: "sowka", label: "Sówka", text: "Nasza bohaterka — brązowa, z różowymi policzkami.", colors: OWL_PALETTE },
  {
    id: "puszczyk",
    label: "Puszczyk",
    text: "Szarobrązowy mieszkaniec parków i lasów.",
    colors: { dark: "#5f5144", body: "#8c7b6b", face: "#d3c2a8", belly: "#eee4d2", beak: "#e9b44c" },
  },
  {
    id: "pojdzka",
    label: "Pójdźka",
    text: "Mała sówka w białe kropeczki, lubi stare sady.",
    colors: { dark: "#6a5644", body: "#937b60", face: "#e2d6c0", belly: "#f6efe2", beak: "#e8d36a" },
  },
  {
    id: "uszatka",
    label: "Uszatka",
    text: "Pomarańczowa, z długimi uszkami z piór.",
    colors: { dark: "#7a4626", body: "#c4773a", face: "#f2ab62", belly: "#f7dcb6", beak: "#7d5a3c" },
  },
  {
    id: "plomykowka",
    label: "Płomykówka",
    text: "Złocista, z białą twarzą w kształcie serca.",
    colors: { dark: "#b47c3e", body: "#deb06c", face: "#fffaf2", belly: "#fffaf2", beak: "#e9c7a1" },
  },
  {
    id: "sniezna",
    label: "Śnieżna",
    text: "Biała jak śnieg, z szarymi plamkami.",
    colors: { dark: "#aab3c2", body: "#eef1f6", face: "#ffffff", belly: "#dfe5ee", beak: "#6f6a80" },
  },
  {
    id: "puchacz",
    label: "Puchacz",
    text: "Największa sowa w Polsce — dumny i puszysty.",
    colors: { dark: "#5a3820", body: "#9c642c", face: "#d99e62", belly: "#ebc48e", beak: "#4f4033" },
  },
]);

export const DEFAULT_SPECIES = "sowka";

// Gatunek sowy po identyfikatorze (null, gdy nie ma takiego).
export const speciesById = (id) => SPECIES.find((item) => item.id === id) || null;

/** Tekst SVG części sowy w kolorach gatunku (tylko kolory z OWL_PALETTE, wielkość liter bez znaczenia). */
export function recolorOwl(svgText, species) {
  return recolorWith(svgText, speciesById(species)?.colors);
}

/**
 * Tekst SVG części sowy w dowolnej palecie o kluczach OWL_PALETTE (gatunek albo skórka za Wypluffki — Analiza 7b,
 * rozdz. 9). Brakujący klucz palety zostawia kolor oryginalny.
 */
export function recolorWith(svgText, colors) {
  if (!colors || colors === OWL_PALETTE) return svgText;
  // Jedno przejście: podmieniony kolor nie jest zamieniany drugi raz.
  return svgText.replace(ORIGINALS, (match) => colors[KEY_OF[match.toLowerCase()]] || match);
}

const KEY_OF = Object.fromEntries(Object.entries(OWL_PALETTE).map(([key, color]) => [color, key]));
const ORIGINALS = new RegExp(Object.values(OWL_PALETTE).join("|"), "gi");

/** Zmiana wyglądu dla atlasu: przekolorowuje pliki sowa/*.svg; Sówka (domyślna) → null (bez zmian). */
export function speciesTransform(species) {
  if (!speciesById(species) || species === DEFAULT_SPECIES) return null;
  return (file, text) => (file.startsWith("sowa/") ? recolorOwl(text, species) : text);
}

/** Zmiana wyglądu dla atlasu z palety (skórka Sówki): przekolorowuje tylko pliki sowa/*.svg. */
export function paletteTransform(colors) {
  if (!colors || colors === OWL_PALETTE) return null;
  return (file, text) => (file.startsWith("sowa/") ? recolorWith(text, colors) : text);
}

// Skórka „Duszek” (Sowi Butik; od 2026-12-13 — uwaga: dawny biały „Duszek” był za podobny do Śnieżnej): zamiast
// tułowia (`sowa/cialo.svg`) Sówka ma na sobie prześcieradło — kopułka z dwoma czubkami uszek, falisty brzeg, fałdy,
// cień z prawej, błysk, dziury na oczy (oczy i źrenice to dalsze warstwy — patrzą przez dziury), szczeliny na skrzydła
// (skrzydła Sówki wychodzą przez nie i dalej machają), zarys dziobka pod materiałem i różowe policzki; spod brzegu
// wystają pomarańczowe paluszki. Skrzydła, stopy i oczy zostają w kolorach Sówki (to ona jest pod prześcieradłem).
export const GHOST_SHEET_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <path d="M20 112 C16 96 16 78 20 64 C22 50 23 36 27 22 Q29 13 36 18 C45 25 53 27 64 27 C75 27 83 25 92 18 Q99 13 101 22 C105 36 106 50 108 64 C112 78 112 96 108 112 Q100.7 120 93.3 112 Q86 120 78.7 112 Q71.3 120 64 112 Q56.7 120 49.3 112 Q42 120 34.7 112 Q27.3 120 20 112 Z" fill="#f8f9fd" stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M108 64 C112 78 112 96 108 112 Q100.7 120 93.3 112 C98 96 98 80 98 68 Z" fill="#e4e8f3"/>
  <g fill="none" stroke="#d6dbe9" stroke-width="2.6" stroke-linecap="round">
    <path d="M33 88 Q30 99 32 108"/>
    <path d="M64 90 Q62 101 64 110"/>
    <path d="M93 88 Q96 99 94 108"/>
  </g>
  <ellipse cx="40" cy="34" rx="6" ry="3.2" transform="rotate(-55 40 34)" fill="#ffffff"/>
  <g fill="#7a4f34" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M30 57 C30 46 37 40 46 40 C55 40 62 46 62 57 C62 67 55 74 46 74 C37 74 30 67 30 57 Z"/>
    <path d="M66 57 C66 46 73 40 82 40 C91 40 98 46 98 57 C98 67 91 74 82 74 C73 74 66 67 66 57 Z"/>
    <ellipse cx="33" cy="73" rx="5.5" ry="9" transform="rotate(14 33 73)"/>
    <ellipse cx="95" cy="73" rx="5.5" ry="9" transform="rotate(-14 95 73)"/>
  </g>
  <path d="M57 72 Q64 68 71 72 Q68 78 64 82 Q60 78 57 72 Z" fill="#eef1f8" stroke="#c9cfdc" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="40" cy="83" rx="6.5" ry="4" fill="#ff9fb2" opacity=".85"/>
  <ellipse cx="88" cy="83" rx="6.5" ry="4" fill="#ff9fb2" opacity=".85"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Duszek”: tułów Sówki zastąpiony prześcieradłem, reszta części bez zmian. */
export function ghostTransform() {
  return (file, text) => (file === "sowa/cialo.svg" ? GHOST_SHEET_SVG : text);
}

// Skórka „Sowa Noir” (nagroda za event „Kto liże cukierki?”, Analiza 15, rozdz. 5): Sówka w szarościach czarno-białego
// filmu, w kapeluszu detektywa ze wstążką i w prochowcu z postawionym kołnierzem i paskiem. Rysunek jest tutaj, a nie
// w assets/svg/, bo tamte pliki używają tylko kolorów Sowiego Świata. Skrzydła i stopy — szara paleta, oczy bez zmian.
export const NOIR_PALETTE = Object.freeze({
  dark: "#565161", // uszka i skrzydła (rękawy)
  body: "#87828f",
  face: "#dcd9e1",
  belly: "#f4f2f6",
  beak: "#b3afbb",
});
export const NOIR_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 44 L27 17 Q41 22 52 33 Z" fill="#565161"/>
    <path d="M92 44 L101 17 Q87 22 76 33 Z" fill="#565161"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#87828f"/>
  </g>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#dcd9e1"/>
  <path d="M46 80 H82 L74 118 H54 Z" fill="#f4f2f6"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M24 80 C30 80 42 82 48 86 L66 117 C42 119 25 104 24 80 Z" fill="#a7a2b0"/>
    <path d="M104 80 C98 80 86 82 80 86 L62 117 C86 119 103 104 104 80 Z" fill="#b5b1bd"/>
    <path d="M27 72 L53 84 L47 99 L36 93 L38 101 L29 95 Z" fill="#cbc7d2"/>
    <path d="M101 72 L75 84 L81 99 L92 93 L90 101 L99 95 Z" fill="#cbc7d2"/>
  </g>
  <path d="M38 106 Q50 112 64 112 Q78 112 90 106" fill="none" stroke="#3b2f4a" stroke-width="7"/>
  <path d="M37 105.5 Q50 112 64 112 Q78 112 91 105.5" fill="none" stroke="#6b6675" stroke-width="3"/>
  <rect x="58" y="106.5" width="12" height="11" rx="2.5" fill="#dcd9e1" stroke="#3b2f4a" stroke-width="2.6"/>
  <ellipse cx="42" cy="78.5" rx="6" ry="3.4" fill="#bdb8c5"/>
  <ellipse cx="86" cy="78.5" rx="6" ry="3.4" fill="#bdb8c5"/>
  <path d="M57 69 Q64 66 71 69 Q68 76 64 80 Q60 76 57 69 Z" fill="#b3afbb" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round">
    <path d="M39 33 C38 20 42 7 51 6 Q58 5 64 11 Q70 5 77 6 C86 7 90 20 89 33 Z" fill="#6b6675"/>
    <path d="M38 24 Q64 32 90 24 L90 34 Q64 41 38 34 Z" fill="#2f2b38"/>
    <path d="M13 37 Q10 30 21 30 Q64 44 107 30 Q118 30 115 37 Q92 49 64 48 Q36 49 13 37 Z" fill="#7a7584"/>
  </g>
  <path d="M46 19 Q47 12 52 11" fill="none" stroke="#a7a2b0" stroke-width="3" stroke-linecap="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Noir”: tułów w kapeluszu i prochowcu, reszta części w szarościach. */
export function noirTransform() {
  const recolor = paletteTransform(NOIR_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? NOIR_BODY_SVG : recolor(file, text));
}

// Skórka „Sowa Alchemik” (nagroda za event „Eliksir Dobrego Hu-hu”, Analiza 16, rozdz. 6): liliowa sowa z mosiężnymi
// goglami na czole, w granatowej pelerynie w złote gwiazdki i z kolorowymi plamami na brzuszku. Tak jak przy „Sowie
// Noir” rysunek tułowia jest tutaj; skrzydła (w kolorze peleryny) i stopy — paleta, oczy bez zmian.
export const ALCHEMIK_PALETTE = Object.freeze({
  dark: "#54479b", // skrzydła (rękawy peleryny)
  body: "#b59ad6",
  face: "#ece2f8",
  belly: "#fff6e3",
  beak: "#f59e3b",
});
export const ALCHEMIK_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 44 L27 17 Q41 22 52 33 Z" fill="#8f73bd"/>
    <path d="M92 44 L101 17 Q87 22 76 33 Z" fill="#8f73bd"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#b59ad6"/>
  </g>
  <ellipse cx="64" cy="98" rx="23" ry="18.5" fill="#fff6e3"/>
  <path d="M56 99 q3.4 -4.6 6.4 -.6 q4.4 1 2 4.8 q-1.4 4.6 -5.4 2.4 q-5.6 -.6 -3 -6.6 Z" fill="#2fa84f"/>
  <path d="M69 92 q4.6 -3 6.4 1.2 q3 3.8 -1.4 5.2 q-3.6 2.4 -5.6 -1 q-3 -2.8 .6 -5.4 Z" fill="#ff9fc4"/>
  <path d="M68 105.6 q3.8 -2.6 6 .4 q1.6 4 -2.6 4.6 q-4.4 .8 -4.6 -2 q-.4 -1.8 1.2 -3 Z" fill="#ff8a2b"/>
  <circle cx="54.4" cy="109" r="2.4" fill="#4d9de0"/>
  <circle cx="64.4" cy="88.6" r="1.8" fill="#ffd23f"/>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#ece2f8"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M23 76 C32 82 47 85 62 85 C51 91 45 103 46 116 C32 111 21 96 23 76 Z" fill="#54479b"/>
    <path d="M105 76 C96 82 81 85 66 85 C77 91 83 103 82 116 C96 111 107 96 105 76 Z" fill="#54479b"/>
  </g>
  <path d="M57 86.4 C49 92 43.6 102 43.8 113.6 M71 86.4 C79 92 84.4 102 84.2 113.6" fill="none" stroke="#8a7bd0" stroke-width="2.6" stroke-linecap="round"/>
  <g fill="#ffd23f">
    <path d="M34 88.6 l1.5 3 3.3 .5 -2.4 2.3 .6 3.3 -3 -1.6 -3 1.6 .6 -3.3 -2.4 -2.3 3.3 -.5 Z"/>
    <path d="M94 88.6 l1.5 3 3.3 .5 -2.4 2.3 .6 3.3 -3 -1.6 -3 1.6 .6 -3.3 -2.4 -2.3 3.3 -.5 Z"/>
    <circle cx="38.4" cy="104" r="1.9"/><circle cx="89.6" cy="104" r="1.9"/>
  </g>
  <ellipse cx="43" cy="78.5" rx="6.5" ry="3.8" fill="#ff9fb2"/>
  <ellipse cx="85" cy="78.5" rx="6.5" ry="3.8" fill="#ff9fb2"/>
  <path d="M57 69 Q64 66 71 69 Q68 76 64 80 Q60 76 57 69 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M64 80.6 l2.2 4.4 4.9 .7 -3.5 3.4 .8 4.8 -4.4 -2.3 -4.4 2.3 .8 -4.8 -3.5 -3.4 4.9 -.7 Z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M27 47 Q33 36 43 30 M101 47 Q95 36 85 30" fill="none" stroke="#3b2f4a" stroke-width="9" stroke-linecap="round"/>
  <path d="M27 47 Q33 36 43 30 M101 47 Q95 36 85 30" fill="none" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/>
  <path d="M59 27 Q64 24 69 27" fill="none" stroke="#3b2f4a" stroke-width="8" stroke-linecap="round"/>
  <g stroke="#3b2f4a" stroke-width="3">
    <circle cx="49.6" cy="27.6" r="12" fill="#d99a2b"/><circle cx="78.4" cy="27.6" r="12" fill="#d99a2b"/>
    <circle cx="49.6" cy="27.6" r="7.6" fill="#8fe8cf"/><circle cx="78.4" cy="27.6" r="7.6" fill="#8fe8cf"/>
  </g>
  <path d="M59.6 26.4 Q64 24.4 68.4 26.4" fill="none" stroke="#d99a2b" stroke-width="3" stroke-linecap="round"/>
  <path d="M45.6 27 Q46 23.6 49 23 M74.4 27 Q74.8 23.6 77.8 23" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Alchemik”: tułów z goglami i peleryną, reszta części w palecie. */
export function alchemikTransform() {
  const recolor = paletteTransform(ALCHEMIK_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? ALCHEMIK_BODY_SVG : recolor(file, text));
}

// Skórka „Sowa Czarodziej” (nagroda za event „Listy z Wysokiej Dziupli”, Analiza 18): karmelowa sowa w granatowej szacie
// z gwiazdką-klamrą, w okrągłych złotych okularach, szaliku w bordowo-kremowe paski i spiczastej, trochę zgiętej czapce.
// Tak jak przy „Sowie Noir” rysunek tułowia jest tutaj; oprawki okularów wystają zza oczu (oczy to dalsza warstwa),
// skrzydła (rękawy szaty) i stopy — paleta.
export const CZARODZIEJ_PALETTE = Object.freeze({
  dark: "#3a4279", // skrzydła (rękawy szaty)
  body: "#c98f5c",
  face: "#f6dfba",
  belly: "#fff3dc",
  beak: "#f59e3b",
});
export const CZARODZIEJ_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L20 25 Q38 25 52 35 Z" fill="#9a6238"/>
    <path d="M92 46 L108 25 Q90 25 76 35 Z" fill="#9a6238"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#c98f5c"/>
  </g>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#f6dfba"/>
  <path d="M52 88 H76 L72 118 H56 Z" fill="#fff3dc"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M23 78 C31 86 44 90 58 90 C53 98 53 108 57 118 C38 117 23 102 23 78 Z" fill="#3a4279"/>
    <path d="M105 78 C97 86 84 90 70 90 C75 98 75 108 71 118 C90 117 105 102 105 78 Z" fill="#3a4279"/>
  </g>
  <path d="M34 100 l1.3 2.6 2.9 .4 -2.1 2 .5 2.9 -2.6 -1.4 -2.6 1.4 .5 -2.9 -2.1 -2 2.9 -.4 Z M94 96 l1.3 2.6 2.9 .4 -2.1 2 .5 2.9 -2.6 -1.4 -2.6 1.4 .5 -2.9 -2.1 -2 2.9 -.4 Z" fill="#ffd23f"/>
  <circle cx="46" cy="110" r="1.8" fill="#ffd23f"/><circle cx="84" cy="110.6" r="1.8" fill="#ffd23f"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M70 90 L88 88 L91 112 L75 114 Z" fill="#fff0d2"/>
    <path d="M71.2 95.6 L88.8 93.6 L89.6 100 L72.4 102 Z M73.6 107.4 L90.4 105.6 L91 112 L75 114 Z" fill="#a3324e" stroke="none"/>
    <path d="M70 90 L88 88 L91 112 L75 114 Z" fill="none"/>
    <path d="M22 74 C34 86 50 90 64 90 C78 90 94 86 106 74 L107 85 C95 97 79 101 64 101 C49 101 33 97 21 85 Z" fill="#fff0d2"/>
    <path d="M30.4 80.6 C34 83.4 38.4 85.6 43 87.2 L40 97 C34.6 95.2 29.6 92.4 25.4 89 Z M55 89.7 C61 90.1 67 90.1 73 89.7 L73.6 100.6 C67.2 101.2 60.8 101.2 54.4 100.6 Z M85 87.2 C89.6 85.6 94 83.4 97.6 80.6 L102.6 89 C98.4 92.4 93.4 95.2 88 97 Z" fill="#a3324e" stroke="none"/>
    <path d="M22 74 C34 86 50 90 64 90 C78 90 94 86 106 74 L107 85 C95 97 79 101 64 101 C49 101 33 97 21 85 Z" fill="none"/>
  </g>
  <g fill="none">
    <circle cx="46" cy="57" r="18" stroke="#3b2f4a" stroke-width="8.4"/><circle cx="82" cy="57" r="18" stroke="#3b2f4a" stroke-width="8.4"/>
    <circle cx="46" cy="57" r="18" stroke="#ffc933" stroke-width="3.6"/><circle cx="82" cy="57" r="18" stroke="#ffc933" stroke-width="3.6"/>
  </g>
  <ellipse cx="35" cy="79.4" rx="6" ry="3.2" fill="#ff9fb2"/>
  <ellipse cx="93" cy="79.4" rx="6" ry="3.2" fill="#ff9fb2"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round">
    <path d="M38 33 C44 24 50 14 58 7 C66 1 80 1 90 9 C84 9.6 80 12 80 15 C84 21 88 27 90 33 Z" fill="#3a4279"/>
    <path d="M40.6 29 Q64 36 87.6 28.4 L90 35 Q64 42.6 38 35.4 Z" fill="#a3324e"/>
    <path d="M12 38 Q9 31.6 20 31 Q64 45 108 31 Q119 31.6 116 38 Q93 49 64 48.4 Q35 49 12 38 Z" fill="#4d579b"/>
  </g>
  <path d="M59 14 l1.7 3.4 3.8 .6 -2.8 2.6 .7 3.8 -3.4 -1.8 -3.4 1.8 .7 -3.8 -2.8 -2.6 3.8 -.6 Z" fill="#ffd23f"/>
  <circle cx="74" cy="22" r="1.9" fill="#ffd23f"/><circle cx="72" cy="10" r="1.6" fill="#ffd23f"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Czarodziej”: tułów w szacie, okularach i czapce, reszta części w palecie. */
export function czarodziejTransform() {
  const recolor = paletteTransform(CZARODZIEJ_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? CZARODZIEJ_BODY_SVG : recolor(file, text));
}
