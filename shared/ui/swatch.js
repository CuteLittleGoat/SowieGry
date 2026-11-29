// Mała głowa sowy w kolorach palety (gatunek z Sowiego Butiku albo skórka za Wypluffki) — inline SVG 44 × 44.
// Klucze palety jak OWL_PALETTE (shared/world/species.js): dark, body, face, belly, beak.
export function owlSwatch(colors, className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z" fill="${colors.dark}" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="22" cy="24" r="17" fill="${colors.body}" stroke="#3b2f4a" stroke-width="2.5"/>
    <ellipse cx="22" cy="35" rx="9" ry="5.5" fill="${colors.belly}"/>
    <path d="M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z" fill="${colors.face}"/>
    <circle cx="16" cy="21" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="28" cy="21" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="16.6" cy="21.4" r="1.6" fill="#3b2f4a"/>
    <circle cx="28.6" cy="21.4" r="1.6" fill="#3b2f4a"/>
    <path d="M20 26 L24 26 L22 30 Z" fill="${colors.beak}" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
}
