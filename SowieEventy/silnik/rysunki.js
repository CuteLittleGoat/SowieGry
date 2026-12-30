// Sowie Eventy — rysunki wielu rzeczy eventu na płótnie gry (Analiza 21): każdy tekst SVG jest raz zamieniany na obrazek,
// a potem tylko kopiowany (`drawImage`). Wskazówkę ze złotą poświatą, która jest w grze sama, rysuje znajdzka.js.

const ROZMIAR = 256;
const ZLOTO = "255, 201, 51";

/**
 * createRysunki({ gotowe }) — `gotowe()` woła się po wczytaniu obrazka (gra, która nie rysuje co klatkę, odświeża widok).
 * Dopóki obrazek się wczytuje, rzeczy nie widać.
 */
export function createRysunki({ gotowe = () => {} } = {}) {
  const obrazki = new Map();

  function obrazek(svg) {
    const jest = obrazki.get(svg);
    if (jest) return jest.canvas;
    const wpis = { canvas: null };
    obrazki.set(svg, wpis);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const skala = ROZMIAR / Math.max(image.width || 1, image.height || 1);
      canvas.width = Math.max(1, Math.round((image.width || 1) * skala));
      canvas.height = Math.max(1, Math.round((image.height || 1) * skala));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      wpis.canvas = canvas;
      gotowe();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    return null;
  }

  return Object.freeze({
    /**
     * Rysuje `svg` ze środkiem w (x, y), szerokością `w` i wysokością `h` (jednostki świata). `obrot` w radianach,
     * `krycie` 0–1, `poswiata` 0–1 — złoty blask pod rzeczą, `sciesnij` — zwężenie w poziomie po obrocie (kręcący się
     * portal). → czy obrazek był już gotowy.
     */
    rysuj(context, svg, x, y, w, h = w, { obrot = 0, krycie = 1, poswiata = 0, sciesnij = 1 } = {}) {
      const gotowy = svg ? obrazek(svg) : null;
      if (!gotowy) return false;
      context.save();
      context.globalAlpha = krycie;
      context.translate(x, y);
      if (poswiata > 0) {
        const promien = Math.max(w, h) * 0.95;
        const blask = context.createRadialGradient(0, 0, promien * 0.15, 0, 0, promien);
        blask.addColorStop(0, `rgba(255, 243, 196, ${0.95 * poswiata})`);
        blask.addColorStop(0.55, `rgba(${ZLOTO}, ${0.5 * poswiata})`);
        blask.addColorStop(1, `rgba(${ZLOTO}, 0)`);
        context.fillStyle = blask;
        context.fillRect(-promien, -promien, promien * 2, promien * 2);
      }
      if (sciesnij !== 1) context.scale(sciesnij, 1);
      if (obrot) context.rotate(obrot);
      context.drawImage(gotowy, -w / 2, -h / 2, w, h);
      context.restore();
      return true;
    },
    ile: () => obrazki.size,
  });
}
