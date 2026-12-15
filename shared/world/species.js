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
