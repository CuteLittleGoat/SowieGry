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

// ---------- Skórka „Sowa Cyberpunk” (nagroda za Sowi Event „Bunt Tostera 3000”, Analiza 19) ----------

// Fioletowa Sówka z przyszłości: różowo-błękitny irokez, świecąca opaska na oczach i kurtka z neonowymi lampasami. Tak
// jak przy „Sowie Noir” rysunek tułowia jest tutaj; opaska jest pod oczami (oczy to dalsza warstwa), skrzydła (rękawy
// kurtki) i stopy — paleta.
export const CYBERPUNK_PALETTE = Object.freeze({
  dark: "#3a3566", // skrzydła (rękawy kurtki)
  body: "#8f7fe0",
  face: "#e8e0ff",
  belly: "#fff6fb",
  beak: "#ffb347",
});
export const CYBERPUNK_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L20 25 Q38 25 52 35 Z" fill="#6a5bc0"/>
    <path d="M92 46 L108 25 Q90 25 76 35 Z" fill="#6a5bc0"/>
    <path d="M46 34 L43 13 L54 20 L58 3 L66 17 L76 5 L77 21 L87 15 L83 34 Z" fill="#ff6fbe"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#8f7fe0"/>
  </g>
  <path d="M50 28 L56 12 L60 27 Z M66 27 L73 14 L75 28 Z" fill="#6ff2e4"/>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#e8e0ff"/>
  <path d="M48 84 H80 L78 118 H50 Z" fill="#fff6fb"/>
  <path d="M56.6 110 V103 C53 100.6 54.6 95 64 95 C73.4 95 75 100.6 71.4 103 V110 Z" fill="#f0c27b" stroke="#b9793c" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="61" cy="103" r="1.4" fill="#3b2f4a"/><circle cx="67" cy="103" r="1.4" fill="#3b2f4a"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M23 78 C30 86 40 89 52 90 C48 98 48 109 53 118 C36 116 23 101 23 78 Z" fill="#3a3566"/>
    <path d="M105 78 C98 86 88 89 76 90 C80 98 80 109 75 118 C92 116 105 101 105 78 Z" fill="#3a3566"/>
    <path d="M22 72 C32 84 44 88 58 89 L52 99 C38 97 27 91 20 81 Z" fill="#4c4680"/>
    <path d="M106 72 C96 84 84 88 70 89 L76 99 C90 97 101 91 108 81 Z" fill="#4c4680"/>
  </g>
  <path d="M26 82 C33 89 42 92 52 93.4 M102 82 C95 89 86 92 76 93.4" fill="none" stroke="#ff7cc4" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M47.6 101 Q46.6 109 49.6 115 M80.4 101 Q81.4 109 78.4 115" fill="none" stroke="#6ff2e4" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M33 101 C29.6 98.6 30 95.4 32 95.6 Q33 95.8 33.2 96.8 Q33.6 95.8 34.6 95.6 C36.6 95.4 37 98.6 33 101 Z" fill="#ff7cc4"/>
  <rect x="21" y="39" width="86" height="36" rx="18" fill="#28213f" stroke="#3b2f4a" stroke-width="4"/>
  <rect x="24.4" y="42.4" width="79.2" height="29.2" rx="14.6" fill="none" stroke="#6ff2e4" stroke-width="2.8"/>
  <circle cx="21.6" cy="57" r="5" fill="#ff7cc4" stroke="#3b2f4a" stroke-width="3"/><circle cx="106.4" cy="57" r="5" fill="#ff7cc4" stroke="#3b2f4a" stroke-width="3"/>
  <ellipse cx="36" cy="79.6" rx="5.6" ry="2.8" fill="#ff9fd0"/>
  <ellipse cx="92" cy="79.6" rx="5.6" ry="2.8" fill="#ff9fd0"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#ffb347" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Cyberpunk”: tułów w kurtce, z irokezem i opaską, reszta części w palecie. */
export function cyberpunkTransform() {
  const recolor = paletteTransform(CYBERPUNK_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? CYBERPUNK_BODY_SVG : recolor(file, text));
}

// ---------- Skórka „Sowa Postapo” (nagroda za Sowi Event „Ostatnia czysta skarpetka”, Analiza 20) ----------

// Zakurzona Sówka z Pustkowia: rozczochrany czub z plastrem, chusta, ładownica ze zwiniętymi skarpetkami i skórzana
// kurtka bez jednego rękawa (na drugim ramieniu ochraniacz z opony). Lewe skrzydło to skórzany rękaw, prawe — gołe pióra.
export const POSTAPO_PALETTE = Object.freeze({
  dark: "#5a4653", // lewe skrzydło (rękaw kurtki)
  body: "#c99a68",
  face: "#f7e4c2",
  belly: "#fff1d6",
  beak: "#f59e3b",
});
// Prawe skrzydło bez rękawa — w kolorze piór.
export const POSTAPO_WING = "#a97848";
const SKARPETKA = (x, y, kolor, pasek) =>
  `<circle cx="${x}" cy="${y}" r="5.6" fill="${kolor}" stroke="#3b2f4a" stroke-width="2.6"/><path d="M${x - 3.4} ${y - 2} Q${x} ${y - 4.6} ${x + 3.4} ${y - 2} M${x - 2.4} ${y + 1.6} Q${x} ${y - 0.4} ${x + 2.4} ${y + 1.6}" fill="none" stroke="${pasek}" stroke-width="1.8" stroke-linecap="round"/>`;
export const POSTAPO_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L20 25 Q38 25 52 35 Z" fill="#a97848"/>
    <path d="M92 46 L108 25 Q90 25 76 35 Z" fill="#a97848"/>
    <path d="M50 32 Q42 24 45 14 Q52 16 55 21 Q55 10 64 6 Q67 13 66 19 Q73 11 82 14 Q80 20 76 23 Q84 24 87 30 Q80 34 76 33 Z" fill="#7a5638"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#c99a68"/>
  </g>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#f7e4c2"/>
  <path d="M46 84 H82 L80 118 H50 Z" fill="#fff1d6"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M22 72 C28 84 40 90 54 92 C48 99 48 109 53 118 C36 116 21 100 22 72 Z" fill="#5a4653"/>
    <path d="M105 80 C99 87 88 91 75 92 C80 99 80 109 75 118 C92 116 105 101 105 80 Z" fill="#5a4653"/>
    <path d="M105 80 L99 82.4 L97.6 90 L92.4 86.6 L88.4 94 L83.6 89.6" fill="none"/>
  </g>
  <path d="M29 92 Q35 100 45 104 M96 96 Q90 103 82 105" fill="none" stroke="#8a7080" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 4"/>
  <path d="M36 90 L90 114" stroke="#3b2f4a" stroke-width="11" stroke-linecap="round"/><path d="M36 90 L90 114" stroke="#8a5a3b" stroke-width="5.6" stroke-linecap="round"/>
  ${SKARPETKA(45, 93, "#ff9fb2", "#ffffff")}${SKARPETKA(57, 99.4, "#8fd3ff", "#ffffff")}${SKARPETKA(69, 104.8, "#ffe066", "#e8604a")}${SKARPETKA(81, 110, "#9be08a", "#ffffff")}
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M30 78 C42 86 52 88 64 88 C76 88 88 86 99 78 L98 87 C88 94 76 96.6 64 96.6 C52 96.6 40 94 30 87 Z" fill="#e0574a"/>
    <path d="M86 88 L99 91 L94 95.6 L100 101 L87 97.4 Z" fill="#e0574a"/>
  </g>
  <g fill="#fff1d6"><circle cx="42" cy="86.6" r="1.7"/><circle cx="53" cy="90.6" r="1.7"/><circle cx="64" cy="92.4" r="1.7"/><circle cx="75" cy="90.6" r="1.7"/><circle cx="86" cy="86.4" r="1.7"/></g>
  <path d="M13 78 C12 63 22 53 35 56 C41 58 42 66 39 72 C31 67 25 71 23 82 C19 84 14 82 13 78 Z" fill="#6d6676" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M16.6 73 l6 2.4 M20 65 l5 4.4 M26.6 60 l3 6 M34.4 59.4 l-.4 6" stroke="#cfc8d6" stroke-width="2.6" stroke-linecap="round"/>
  <g transform="rotate(-24 84 33)"><rect x="74" y="29" width="20" height="8" rx="4" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="2.4"/><path d="M81 31.6 v3 M84 31.6 v3 M87 31.6 v3" stroke="#d69a6a" stroke-width="1.5" stroke-linecap="round"/></g>
  <ellipse cx="35" cy="75.6" rx="6" ry="3.2" fill="#ff9fb2"/>
  <ellipse cx="93" cy="75.6" rx="6" ry="3.2" fill="#ff9fb2"/>
  <path d="M30 70 l5 -2 M31.6 73 l3.6 -1.4" stroke="#b98a5e" stroke-width="2" stroke-linecap="round"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Postapo”: tułów w kurtce, lewe skrzydło w rękawie, prawe bez rękawa. */
export function postapoTransform() {
  const recolor = paletteTransform(POSTAPO_PALETTE);
  const bare = paletteTransform({ ...POSTAPO_PALETTE, dark: POSTAPO_WING });
  return (file, text) => {
    if (file === "sowa/cialo.svg") return POSTAPO_BODY_SVG;
    return (file === "sowa/skrzydlo-prawe.svg" ? bare : recolor)(file, text);
  };
}

// ---------- Skórka „Sowiedźmin” (nagroda za Sowi Event „Sowiedźmin i Potwór z Grządek”, Analiza 21) ----------

// Sówka ze Szkoły Sowy: białe piórka spięte w kitkę, plasterek na policzku, skórzany kubraczek z ćwiekami, amulet z głową
// sowy i dwa miecze na plecach. Części tułowia są osobno, bo w evencie Sowiedźmin odzyskuje miecze po kolei
// (SowieEventy/sowiedzmin/grafiki.js).
export const SOWIEDZMIN_PALETTE = Object.freeze({
  dark: "#6b4a3a", // skrzydła (skórzane rękawy)
  body: "#c9a582",
  face: "#fbeedb",
  belly: "#fff4e0",
  beak: "#f59e3b",
});
const REKOJESC = (x, y, obrot, jelec, uchwyt, galka) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot})" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"><rect x="-3.6" y="-25" width="7.2" height="20" rx="2.4" fill="${uchwyt}"/><path d="M-2.4 -19.6 l4.8 2.8 M-2.4 -13.6 l4.8 2.8" stroke-width="1.6"/><rect x="-10" y="-8" width="20" height="6.6" rx="3.2" fill="${jelec}"/><circle cx="0" cy="-27" r="4.6" fill="${galka}"/></g>`;
/** Rękojeści mieczy wystające zza ramienia: stalowego i srebrnego. */
export const SOWIEDZMIN_MIECZE = Object.freeze({
  srebrny: REKOJESC(107, 57, 31, "#eef3ff", "#4d6fb0", "#eef3ff"),
  stalowy: REKOJESC(95, 35, 15, "#b9bfd0", "#8a4a3a", "#e0b04a"),
});
export const SOWIEDZMIN_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  ${SOWIEDZMIN_MIECZE.srebrny}
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L21 24 Q38 25 52 35 Z" fill="#e3deef"/>
    <path d="M92 46 L107 24 Q90 25 76 35 Z" fill="#e3deef"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#c9a582"/>
  </g>
  ${SOWIEDZMIN_MIECZE.stalowy}
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#fbeedb"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round">
    <path d="M23 78 C34 88 48 92 64 92 C80 92 94 88 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="#5b4038"/>
    <path d="M64 92 V118" fill="none"/>
    <path d="M22 71 C31 82 41 86 51 88 L44 99 C33 96 25 90 20 81 Z M106 71 C97 82 87 86 77 88 L84 99 C95 96 103 90 108 81 Z" fill="#7d5a48"/>
    <path d="M31 79 C42 86 52 89 64 89 C76 89 86 86 97 79 L95 88 C85 94 75 96 64 96 C53 96 43 94 33 88 Z" fill="#a3324e"/>
  </g>
  <g fill="#e6ebf7" stroke="#3b2f4a" stroke-width="1.6">
    <circle cx="30" cy="85" r="2.3"/><circle cx="37" cy="90" r="2.3"/><circle cx="98" cy="85" r="2.3"/><circle cx="91" cy="90" r="2.3"/>
    <circle cx="36" cy="103" r="2.1"/><circle cx="44" cy="109" r="2.1"/><circle cx="92" cy="103" r="2.1"/><circle cx="84" cy="109" r="2.1"/>
  </g>
  <path d="M49 94 Q54 101 60 103 M79 94 Q74 101 68 103" fill="none" stroke="#3b2f4a" stroke-width="4.4" stroke-linecap="round"/><path d="M49 94 Q54 101 60 103 M79 94 Q74 101 68 103" fill="none" stroke="#e6ebf7" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M55 101 L54 93.6 L60 97 H68 L74 93.6 L73 101 C76 107 71 114 64 114 C57 114 52 107 55 101 Z" fill="#dfe6f5" stroke="#3b2f4a" stroke-width="2.8" stroke-linejoin="round"/>
  <circle cx="60.4" cy="103" r="2.5" fill="#ffc933" stroke="#3b2f4a" stroke-width="1.3"/><circle cx="67.6" cy="103" r="2.5" fill="#ffc933" stroke="#3b2f4a" stroke-width="1.3"/><path d="M62.4 106.4 H65.6 L64 109.4 Z" fill="#f59e3b"/>
  <g stroke="#3b2f4a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M50 27 C40 22 36 14 38 5 C43 9 46 9 50 8 C51 3 56 1 61 2 C60 6 62 8 65 9 C73 13 74 21 70 28 Z" fill="#f6f4fc"/>
    <path d="M21 70 C15 46 32 23 64 23 C96 23 113 46 107 70 C109 78 107 84 104 88 C101 80 101 72 100 63 C98 52 92 43 82 38 C76 36 70 37 64 41 C58 37 52 36 46 38 C36 43 30 52 28 63 C27 72 27 80 24 88 C21 84 19 78 21 70 Z" fill="#f6f4fc"/>
    <path d="M50 26.6 Q60 30.4 71 26.4 L69.6 20.6 Q60 24 51.6 20.8 Z" fill="#a3324e" stroke-width="2.8"/>
  </g>
  <path d="M44 14 Q50 14 54 18 M34 44 Q40 34 52 31 M94 44 Q88 34 76 31 M24.6 62 Q24 70 24.4 77 M103.4 62 Q104 70 103.6 77" fill="none" stroke="#cfc8e0" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="38" cy="75.4" rx="5.6" ry="3" fill="#ff9fb2"/>
  <g transform="rotate(-20 81 76.4)"><rect x="72.6" y="73" width="16.8" height="6.8" rx="3.4" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="2.2"/><path d="M78.6 75.2 v2.4 M81 75.2 v2.4 M83.4 75.2 v2.4" stroke="#d69a6a" stroke-width="1.4" stroke-linecap="round"/></g>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowiedźmin”: tułów w kubraczku, z kitką i mieczami, reszta części w palecie. */
export function sowiedzminTransform() {
  const recolor = paletteTransform(SOWIEDZMIN_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? SOWIEDZMIN_BODY_SVG : recolor(file, text));
}

// ---------- Skórka „Sowa Duszkołap” (nagroda za Sowi Event „Pogotowie Duszkowe”) ----------

// Sówka z Pogotowia Duszkowego: kombinezon z naszywką, czołówka i odkurzacz babci na plecach, z rurą przez ramię.
export const DUSZKOLAP_PALETTE = Object.freeze({
  dark: "#cfb070", // skrzydła (rękawy kombinezonu)
  body: "#9cb9d3",
  face: "#f1f7ff",
  belly: "#fffdf4",
  beak: "#f59e3b",
});
/** Odkurzacz babci widoczny zza ramienia: turkusowy, w kwiatki. */
export const DUSZKOLAP_ODKURZACZ = `<g stroke="#3b2f4a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M100 18 Q109 8 119 17" fill="none" stroke-width="8"/><path d="M100 18 Q109 8 119 17" fill="none" stroke="#e8604a" stroke-width="3"/>
    <path d="M92 30 C92 18 100 14 109 14 C119 14 125 20 125 31 V62 C125 70 118 74 108 74 H92 Z" fill="#4dbdb4"/>
    <path d="M92 36 H125" fill="none"/>
  </g>
  <g fill="#fff1d6"><circle cx="112" cy="46" r="2.2"/><circle cx="116.4" cy="49.4" r="2.2"/><circle cx="114.6" cy="54.6" r="2.2"/><circle cx="109.4" cy="54.6" r="2.2"/><circle cx="107.6" cy="49.4" r="2.2"/></g><circle cx="112" cy="50.6" r="2.4" fill="#ffc933"/>
  <circle cx="102" cy="25.6" r="2.6" fill="#ffc933" stroke="#3b2f4a" stroke-width="1.6"/><circle cx="112" cy="25" r="2.6" fill="#ff9fb2" stroke="#3b2f4a" stroke-width="1.6"/>`;
/** Naszywka Pogotowia: duszek w szlafmycy (środek w 0, 0). */
export const DUSZKOLAP_NASZYWKA = `<circle r="11" fill="#a3324e" stroke="#3b2f4a" stroke-width="2.4"/>
  <path d="M-6.4 7 V-0.6 C-6.4 -5 -3.6 -7.4 0 -7.4 C3.6 -7.4 6.4 -5 6.4 -0.6 V7 Q4.6 8.6 3.2 6.8 Q1.6 5.2 0 6.8 Q-1.6 5.2 -3.2 6.8 Q-4.6 8.6 -6.4 7 Z" fill="#ffffff"/>
  <path d="M-6 -3.6 C-4 -9.4 3 -10.4 8.6 -5.8 L5.8 -3 Q0 -5.4 -6 -3.6 Z" fill="#ffc933" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/><circle cx="8.8" cy="-4.8" r="1.8" fill="#ffffff" stroke="#3b2f4a" stroke-width="1"/>
  <circle cx="-2.4" cy="0" r="1.3" fill="#3b2f4a"/><circle cx="2.4" cy="0" r="1.3" fill="#3b2f4a"/><path d="M-1.6 2.8 Q0 4.4 1.6 2.8" fill="none" stroke="#3b2f4a" stroke-width="1.1" stroke-linecap="round"/>`;
export const DUSZKOLAP_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  ${DUSZKOLAP_ODKURZACZ}
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L21 24 Q38 25 52 35 Z" fill="#7f9fbd"/>
    <path d="M92 46 L107 24 Q90 25 76 35 Z" fill="#7f9fbd"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="#9cb9d3"/>
  </g>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="#f1f7ff"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M23 78 C34 87 48 91 64 91 C80 91 94 87 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="#dcc084"/>
    <path d="M64 97 V117" fill="none" stroke-width="2.6"/>
    <path d="M30 80 C40 87 50 90 60 90.4 L56 103 C46 101 36 95 30 80 Z M98 80 C88 87 78 90 68 90.4 L72 103 C82 101 92 95 98 80 Z" fill="#c9a65f"/>
    <path d="M25 99 Q43 112 64 112 Q85 112 103 99 L101 105 Q84 118 64 118 Q44 118 27 105 Z" fill="#8a5a3b" stroke-width="2.6"/>
    <rect x="57.6" y="107" width="12.8" height="9.6" rx="2" fill="#ffc933" stroke-width="2.4"/>
  </g>
  <path d="M106 62 C112 80 98 92 82 96 C68 99 54 98 44 104" fill="none" stroke="#3b2f4a" stroke-width="11" stroke-linecap="round"/><path d="M106 62 C112 80 98 92 82 96 C68 99 54 98 44 104" fill="none" stroke="#aeb9cc" stroke-width="6" stroke-linecap="round"/><path d="M106 62 C112 80 98 92 82 96 C68 99 54 98 44 104" fill="none" stroke="#7d8aa3" stroke-width="6" stroke-dasharray="2 4"/>
  <path d="M47 98 L36 100 L27 110 L38 116 L49 109 Z" fill="#e8604a" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <g transform="translate(41 91) scale(.72)">${DUSZKOLAP_NASZYWKA}</g>
  <path d="M24 50 C36 32 50 28 64 28 C78 28 92 32 104 50" fill="none" stroke="#3b2f4a" stroke-width="9" stroke-linecap="round"/><path d="M24 50 C36 32 50 28 64 28 C78 28 92 32 104 50" fill="none" stroke="#e8604a" stroke-width="4" stroke-linecap="round"/>
  <circle cx="64" cy="26" r="11" fill="#5b5470" stroke="#3b2f4a" stroke-width="3.4"/><circle cx="64" cy="26" r="7" fill="#fff3b0" stroke="#ffc933" stroke-width="2"/><path d="M60.6 24.6 Q62 21.6 65 21.8" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="35" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/><ellipse cx="93" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Duszkołap”: tułów w kombinezonie z odkurzaczem, reszta części w palecie. */
export function duszkolapTransform() {
  const recolor = paletteTransform(DUSZKOLAP_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? DUSZKOLAP_BODY_SVG : recolor(file, text));
}

// Sowa Zombie: zielonkawa z niewyspania, piżama w paski z łatą, opaska na oczy na czole, plaster i kiełek na głowie.
export const ZOMBIE_PALETTE = Object.freeze({
  dark: "#7fa9c9", // skrzydła (rękawy piżamy)
  body: "#a3c48b",
  face: "#eef6dc",
  belly: "#fffdf4",
  beak: "#f0a94a",
});
/** Kiełek, który wyrósł na głowie (środek dołu w 0, 0). */
export const ZOMBIE_KIELEK = `<g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M0 2 Q-1 -6 1 -11" fill="none" stroke-width="4"/><path d="M1 -9 C-9 -8 -16 -14 -15 -21 C-7 -22 0 -17 1 -9 Z" fill="#7bc86c"/><path d="M1 -9 C1 -18 8 -24 16 -22 C17 -14 10 -8 1 -9 Z" fill="#9be08a"/></g>`;
/** Tułów w kolorach `piora`, `uszy` i `twarz` (event zmienia je, gdy Sowa Zombie zdrowieje). */
export const zombieBody = ({
  piora = "#a3c48b",
  uszy = "#84a86e",
  twarz = "#eef6dc",
} = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g transform="translate(64 27)">${ZOMBIE_KIELEK}</g>
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L21 24 Q38 25 52 35 Z" fill="${uszy}"/>
    <path d="M92 46 L107 24 Q90 25 76 35 Z" fill="${uszy}"/>
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="${piora}"/>
  </g>
  <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="${twarz}"/>
  <path d="M23 78 C34 87 48 91 64 91 C80 91 94 87 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="#a9cfe8"/>
  <path d="M33 85.6 C33 96 37 106 43 112.6 M48 90 C48 100 49 110 51 116 M80 90 C80 100 79 110 77 116 M95 85.6 C95 96 91 106 85 112.6" fill="none" stroke="#ffffff" stroke-width="5"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M23 78 C34 87 48 91 64 91 C80 91 94 87 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="none"/>
    <path d="M64 97 V117" fill="none" stroke-width="2.6"/>
    <path d="M30 80 C40 87 50 90 61 90.4 L56 104 C46 101 36 95 30 80 Z M98 80 C88 87 78 90 67 90.4 L72 104 C82 101 92 95 98 80 Z" fill="#7fa9c9"/>
    <g stroke-width="2.2"><circle cx="69.6" cy="103" r="2.6" fill="#ffd23f"/><circle cx="69.6" cy="111.6" r="2.6" fill="#ffd23f"/></g>
    <g transform="rotate(-9 43 105)"><rect x="37" y="99.6" width="12" height="11" rx="1.6" fill="#ffb35c" stroke-width="2.2"/><path d="M40 97.4 V101 M46 97.4 V101 M40 109.4 V113 M46 109.4 V113" stroke-width="1.6"/></g>
  </g>
  <path d="M27 46 Q44 31 64 31 Q84 31 101 46" fill="none" stroke="#3b2f4a" stroke-width="5.4" stroke-linecap="round"/><path d="M27 46 Q44 31 64 31 Q84 31 101 46" fill="none" stroke="#6b5ba8" stroke-width="2" stroke-linecap="round"/>
  <path d="M42 33 Q47 24 58 26 Q64 28 70 26 Q81 24 86 33 Q83 42 73 40.4 Q67 39.4 64 36 Q61 39.4 55 40.4 Q45 42 42 33 Z" fill="#8f7fd0" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M48 32 Q53 36.4 58 32 M70 32 Q75 36.4 80 32" fill="none" stroke="#3b2f4a" stroke-width="2.4" stroke-linecap="round"/>
  <g transform="rotate(28 97 66)"><rect x="89" y="69" width="16" height="7" rx="3.5" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="2.2"/><path d="M95 69.4 V75.6 M99 69.4 V75.6" stroke="#d99f78" stroke-width="1.4"/></g>
  <ellipse cx="35" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f0a94a" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
export const ZOMBIE_BODY_SVG = zombieBody();

/** Zmiana wyglądu dla atlasu — skórka „Sowa Zombie”: tułów w piżamie z kiełkiem na głowie, reszta części w palecie. */
export function zombieTransform() {
  const recolor = paletteTransform(ZOMBIE_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? ZOMBIE_BODY_SVG : recolor(file, text));
}

// ---------- Skórka „Sowa Mistrz Gry” (nagroda za Sowi Event „Krytyczne Hu-hu”) ----------

// Sówka w płaszczu z kapturem: złote lamówki, zapinka z kostki k20, ołówek za uchem i woreczek na kostki.
export const MISTRZ_PALETTE = Object.freeze({
  dark: "#8a2c46", // skrzydła (rękawy płaszcza)
  body: "#d9a1ad",
  face: "#fdeef0",
  belly: "#fff8ef",
  beak: "#f59e3b",
});
/** Zapinka płaszcza: złota k20 (środek w 0, 0). */
export const MISTRZ_ZAPINKA = `<g stroke="#3b2f4a" stroke-linejoin="round"><path d="M0 -11 L9.6 -5.5 V5.5 L0 11 L-9.6 5.5 V-5.5 Z" fill="#f0b429" stroke-width="2.6"/><path d="M0 -6.6 L6 3.8 H-6 Z" fill="#ffe08a" stroke-width="1.6"/><path d="M0 -11 V-6.6 M9.6 -5.5 L0 -6.6 L-9.6 -5.5 M9.6 -5.5 L6 3.8 L9.6 5.5 M-9.6 -5.5 L-6 3.8 L-9.6 5.5 M6 3.8 L0 11 L-6 3.8" fill="none" stroke-width="1.3"/></g>`;
export const MISTRZ_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <g stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M36 46 L20 21 Q39 22 53 33 Z" fill="#6f2038"/><path d="M92 46 L108 21 Q89 22 75 33 Z" fill="#6f2038"/>
    <path d="M64 22 C94 22 108 45 108 74 C108 102 89 119 64 119 C39 119 20 102 20 74 C20 45 34 22 64 22 Z" fill="#8a2c46"/>
  </g>
  <path d="M64 33 C88 33 103.4 44 103.4 60 C103.4 77 92 84.6 82 84.6 C74 84.6 68 81 64 78 C60 81 54 84.6 46 84.6 C36 84.6 24.6 77 24.6 60 C24.6 44 40 33 64 33 Z" fill="#d9a1ad"/>
  <path d="M64 46 C58 40 50 38 44 39 C32 41 28 49 28 59 C28 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 100 70 100 59 C100 49 96 41 84 39 C78 38 70 40 64 46 Z" fill="#fdeef0"/>
  <path d="M24 64 C21 46 38 31.6 64 31.6 C90 31.6 107 46 104 64" fill="none" stroke="#3b2f4a" stroke-width="7" stroke-linecap="round"/><path d="M24 64 C21 46 38 31.6 64 31.6 C90 31.6 107 46 104 64" fill="none" stroke="#ffc933" stroke-width="3" stroke-linecap="round"/>
  <g stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M52 84 Q64 90 76 84 L84 117 Q64 121 44 117 Z" fill="#fff8ef"/>
    <path d="M22 78 C32 86 46 90 62 90 C56 98 50 108 48 117.6 C32 112 22 98 22 78 Z M106 78 C96 86 82 90 66 90 C72 98 78 108 80 117.6 C96 112 106 98 106 78 Z" fill="#a43a56"/>
  </g>
  <path d="M59 93 C54.6 100 51.6 108 50.6 115.4 M69 93 C73.4 100 76.4 108 77.4 115.4 M25 84 C34 90.6 46 94 57 94.4 M103 84 C94 90.6 82 94 71 94.4" fill="none" stroke="#ffc933" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M60 104 h1.6 M66.4 104 h1.6 M60 110.6 h1.6 M66.4 110.6 h1.6" stroke="#d9a1ad" stroke-width="2.4" stroke-linecap="round"/>
  <g transform="translate(92 104) rotate(-8)" stroke="#3b2f4a" stroke-linejoin="round"><path d="M-7 -5 C-12 2 -10 10 0 10 C10 10 12 2 7 -5 Z" fill="#c99a5c" stroke-width="2.6"/><path d="M-8 -5 Q0 -2 8 -5 L6 -10 Q0 -7.4 -6 -10 Z" fill="#e2bd86" stroke-width="2.2"/><rect x="-3.6" y="0" width="7.2" height="7.2" rx="1.6" fill="#ffffff" stroke-width="1.5"/><circle cx="-1.2" cy="2.4" r=".9" fill="#3b2f4a" stroke="none"/><circle cx="1.2" cy="4.8" r=".9" fill="#3b2f4a" stroke="none"/></g>
  <g transform="translate(64 92)">${MISTRZ_ZAPINKA}</g>
  <g transform="rotate(-24 98 34)" stroke="#3b2f4a" stroke-width="2.4" stroke-linejoin="round"><path d="M84 30.6 H112 V38 H84 L77 34.3 Z" fill="#ffd23f"/><path d="M84 30.6 L77 34.3 L84 38 Z" fill="#fdebd0"/><path d="M106 30.6 H113 Q115.4 34.3 113 38 H106 Z" fill="#ff9fb2"/></g>
  <ellipse cx="36" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/><ellipse cx="92" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/>
  <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Zmiana wyglądu dla atlasu — skórka „Sowa Mistrz Gry”: tułów w płaszczu z kapturem, reszta części w palecie. */
export function mistrzTransform() {
  const recolor = paletteTransform(MISTRZ_PALETTE);
  return (file, text) => (file === "sowa/cialo.svg" ? MISTRZ_BODY_SVG : recolor(file, text));
}
