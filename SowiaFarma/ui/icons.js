// Sowia Farma — ikony ekwipunku w HTML (etap F6): kopia płótna z pamięci render/items.js jako węzeł <canvas> o stałym
// rozmiarze CSS (pasek, plecak, skrzynia, sklepy, targ). Płótno z pamięci ma piksele urządzenia (do ×2), więc ikona jest
// ostra na telefonach z gęstym ekranem.

/** Gęstość pikseli ikon (najwyżej 2 — więcej nie widać, a płótna rosną). */
export const iconRatio = () => Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);

/** Węzeł <canvas> z kopią `source` w kwadracie `cssPx` px. */
export function iconElement(source, cssPx, className = "farma-icon") {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.style.width = `${cssPx}px`;
  canvas.style.height = `${cssPx}px`;
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  canvas.getContext("2d").drawImage(source, 0, 0);
  return canvas;
}
