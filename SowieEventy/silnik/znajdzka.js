// Sowie Eventy — rysowanie znajdźki eventu na płótnie gry (Analiza 15, rozdz. 4.1). Rysunek SVG z danych eventu jest raz
// zamieniany na obrazek ze złotą poświatą, a potem tylko kopiowany (`drawImage`), więc nie obciąża telefonu.

const ROZMIAR = 192;
// Jaką część obrazka zajmuje sama znajdźka (reszta to poświata).
const UDZIAL = 0.6;

/**
 * createZnajdzka({ rysunek, gotowe }) — `rysunek()` zwraca SVG działającego eventu albo null (`createTropy().rysunek`),
 * `gotowe()` — obrazek już się wczytał (gra, która nie rysuje co klatkę, odświeża widok).
 */
export function createZnajdzka({ rysunek, gotowe = () => {} }) {
  let zrodlo = null;
  let obrazek = null;

  // Zamienia SVG na obrazek (raz na event). Dopóki się nie wczyta, znajdźki nie widać.
  function przygotuj() {
    const svg = rysunek();
    if (!svg || svg === zrodlo) return;
    zrodlo = svg;
    obrazek = null;
    const image = new Image();
    image.onload = () => {
      if (svg !== zrodlo) return;
      const canvas = document.createElement("canvas");
      canvas.width = ROZMIAR;
      canvas.height = ROZMIAR;
      const context = canvas.getContext("2d");
      const srodek = ROZMIAR / 2;
      const poswiata = context.createRadialGradient(srodek, srodek, ROZMIAR * 0.15, srodek, srodek, srodek);
      poswiata.addColorStop(0, "rgba(255, 243, 196, 0.95)");
      poswiata.addColorStop(0.55, "rgba(255, 201, 51, 0.5)");
      poswiata.addColorStop(1, "rgba(255, 201, 51, 0)");
      context.fillStyle = poswiata;
      context.fillRect(0, 0, ROZMIAR, ROZMIAR);
      const bok = ROZMIAR * UDZIAL;
      context.drawImage(image, srodek - bok / 2, srodek - bok / 2, bok, bok);
      obrazek = canvas;
      gotowe();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  return Object.freeze({
    przygotuj,
    /** Rysuje znajdźkę o boku `bok` ze środkiem w (x, y); lekko pulsuje z czasem gry `time` (s). */
    rysuj(context, x, y, bok, time = 0) {
      przygotuj();
      if (!obrazek) return;
      const caly = (bok / UDZIAL) * (1 + Math.sin(time * 5) * 0.06);
      context.drawImage(obrazek, x - caly / 2, y - caly / 2, caly, caly);
    },
    gotowa: () => Boolean(obrazek),
  });
}
