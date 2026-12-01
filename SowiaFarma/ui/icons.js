// Sowia Farma — ikony ekwipunku w HTML (etap F6; F8 — płynność): obrazek <img> z płótna z pamięci render/items.js
// o stałym rozmiarze CSS (pasek, HUD, plecak, skrzynia, sklepy, targ, prognoza). Płótno z pamięci ma piksele
// urządzenia (do ×2), więc ikona jest ostra na telefonach z gęstym ekranem. Obrazki zamiast osobnych płócien: kilka
// płócien w pasku spowalniało składanie każdej klatki gry (pomiar F8: przeloty 28 → 36 kl./s bez karty graficznej).

/** Gęstość pikseli ikon (najwyżej 2 — więcej nie widać, a płótna rosną). */
export const iconRatio = () => Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);

// Adresy obrazków (data:) płócien z pamięci — liczone raz na płótno (toDataURL jest drogie).
const urls = new WeakMap();

/**
 * Węzeł <img> z obrazkiem płótna `source` (płótno z pamięci render/items.js) w kwadracie `cssPx` px. Obrazek, nie
 * osobne płótno: przeglądarka maluje go razem z przyciskiem, bez dodatkowej warstwy przy każdej klatce gry.
 */
export function iconElement(source, cssPx, className = "farma-icon") {
  let url = urls.get(source);
  if (!url) {
    url = source.toDataURL();
    urls.set(source, url);
  }
  const image = document.createElement("img");
  image.src = url;
  image.width = cssPx;
  image.height = cssPx;
  image.style.width = `${cssPx}px`;
  image.style.height = `${cssPx}px`;
  image.className = className;
  image.alt = "";
  image.setAttribute("aria-hidden", "true");
  image.draggable = false;
  return image;
}
