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

/**
 * Mały duszek — skórka „Duszek” z Sowiego Butiku (Sówka w prześcieradle z czubkami uszek, dziurami na oczy, szczelinami
 * na skrzydła, falistym brzegiem i paluszkami spod spodu) — inline SVG 44 × 44 jak `owlSwatch`.
 */
export function ghostSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M15 41 l-1.6 2.4 h4.4 Z M29 41 l-1.6 2.4 h4.4 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M6 40 C4.6 33 5 26 6.6 21 C7.4 15 8 10 9.6 5.6 Q10.4 2.4 12.8 4.4 C16 7 19 7.6 22 7.6 C25 7.6 28 7 31.2 4.4 Q33.6 2.4 34.4 5.6 C36 10 36.6 15 37.4 21 C39 26 39.4 33 38 40 Q35.4 43 32.8 40 Q30.2 43 27.6 40 Q25 43 22.4 40 Q19.8 43 17.2 40 Q14.6 43 12 40 Q9.4 43 6.8 40 Z" fill="#f8f9fd" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M37.4 21 C39 26 39.4 33 38 40 Q35.4 43 32.8 40 C34.6 34 34.6 28 34 23 Z" fill="#e4e8f3"/>
    <ellipse cx="12.6" cy="11" rx="2.2" ry="1.2" transform="rotate(-55 12.6 11)" fill="#ffffff"/>
    <circle cx="16" cy="19.5" r="5.8" fill="#8a5a3b" stroke="#3b2f4a" stroke-width="1.2"/>
    <circle cx="28" cy="19.5" r="5.8" fill="#8a5a3b" stroke="#3b2f4a" stroke-width="1.2"/>
    <circle cx="16" cy="19.5" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.2"/>
    <circle cx="28" cy="19.5" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.2"/>
    <circle cx="16.6" cy="19.9" r="1.7" fill="#3b2f4a"/>
    <circle cx="28.6" cy="19.9" r="1.7" fill="#3b2f4a"/>
    <path d="M7.4 23 q-3.6 4 -2.6 9 q3.4 -2.2 4.4 -6.4 Z M36.6 23 q3.6 4 2.6 9 q-3.4 -2.2 -4.4 -6.4 Z" fill="#8a5a3b" stroke="#3b2f4a" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M20 25.4 Q22 24.2 24 25.4 Q23 27.4 22 28.4 Q21 27.4 20 25.4 Z" fill="#eef1f8" stroke="#c9cfdc" stroke-width="1"/>
    <ellipse cx="12" cy="28" rx="2.3" ry="1.4" fill="#ff9fb2" opacity=".85"/>
    <ellipse cx="32" cy="28" rx="2.3" ry="1.4" fill="#ff9fb2" opacity=".85"/>
  </svg>`;
}
