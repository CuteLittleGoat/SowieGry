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
 * Mały duszek — skórka „Duszek” z Sowiego Butiku: Sówka w prześcieradle jak na dużym rysunku (shared/world/species.js,
 * `GHOST_SHEET_SVG`). Prześcieradło z dwoma miękkimi czubkami (uszka pod spodem), cieniem z prawej i trzema fałdami,
 * falisty brzeg (6 falbanek), dwie ciemne dziury z oczkami Sówki, brązowe skrzydła wystające przez rozcięcia po bokach
 * (z ciemną szczeliną u nasady), ledwie widoczny dziobek pod materiałem, różowe policzki i paluszki spod brzegu —
 * inline SVG 44 × 44 jak `owlSwatch` (uwaga użytkownika z 2026-12-13: miniaturka też w prześcieradle).
 */
export function ghostSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M16.4 40.4 l-1.7 2.8 h4.4 Z M27.6 40.4 l-1.7 2.8 h4.4 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M9 39.4 C7.4 33 7.6 26 8.6 20 C9.2 14 9.8 9.6 11.2 6.6 Q12.4 3.8 14.8 5.8 C17.2 7.6 19.4 8.2 22 8.2 C24.6 8.2 26.8 7.6 29.2 5.8 Q31.6 3.8 32.8 6.6 C34.2 9.6 34.8 14 35.4 20 C36.4 26 36.6 33 35 39.4 Q32.8 42 30.7 39.4 Q28.5 42 26.3 39.4 Q24.2 42 22 39.4 Q19.8 42 17.7 39.4 Q15.5 42 13.3 39.4 Q11.2 42 9 39.4 Z" fill="#f8f9fd" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M35.4 20 C36.4 26 36.6 33 35 39.4 Q33.9 40.7 32.8 40.3 C34 33.4 33.8 27 32.6 22 Z" fill="#e4e8f3"/>
    <path d="M14.6 29 Q13.8 34.2 15 39.6 M22 30.4 Q21.5 35.2 22 40.2 M29.4 29 Q30.2 34.2 29 39.6" fill="none" stroke="#d6dbe9" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="14" cy="10.6" rx="2.1" ry="1.1" transform="rotate(-55 14 10.6)" fill="#ffffff"/>
    <ellipse cx="10.4" cy="24.6" rx="1.3" ry="2.8" fill="#7a4f34" stroke="#3b2f4a" stroke-width="1"/>
    <ellipse cx="33.6" cy="24.6" rx="1.3" ry="2.8" fill="#7a4f34" stroke="#3b2f4a" stroke-width="1"/>
    <path d="M10.8 22.6 Q5 21.4 1.6 24.8 Q5.4 27.8 10.8 26.6 Z M33.2 22.6 Q39 21.4 42.4 24.8 Q38.6 27.8 33.2 26.6 Z" fill="#8a5a3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M9.4 24.6 Q6.4 24.2 3.8 25 M34.6 24.6 Q37.6 24.2 40.2 25" fill="none" stroke="#c08a5e" stroke-width=".9" stroke-linecap="round"/>
    <circle cx="16.8" cy="17.6" r="5.4" fill="#7a4f34" stroke="#3b2f4a" stroke-width="1.3"/>
    <circle cx="27.2" cy="17.6" r="5.4" fill="#7a4f34" stroke="#3b2f4a" stroke-width="1.3"/>
    <circle cx="16.8" cy="17.6" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.1"/>
    <circle cx="27.2" cy="17.6" r="3.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.1"/>
    <circle cx="17.3" cy="18" r="1.8" fill="#3b2f4a"/>
    <circle cx="27.7" cy="18" r="1.8" fill="#3b2f4a"/>
    <circle cx="16.7" cy="17.2" r=".6" fill="#ffffff"/>
    <circle cx="27.1" cy="17.2" r=".6" fill="#ffffff"/>
    <path d="M20.7 23.6 Q22 22.8 23.3 23.6 Q22.7 25.2 22 25.9 Q21.3 25.2 20.7 23.6 Z" fill="#eef1f8" stroke="#c9cfdc" stroke-width=".9"/>
    <ellipse cx="13.8" cy="25.6" rx="2" ry="1.2" fill="#ff9fb2" opacity=".85"/>
    <ellipse cx="30.2" cy="25.6" rx="2" ry="1.2" fill="#ff9fb2" opacity=".85"/>
  </svg>`;
}
