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

/**
 * Mała Sowa Noir — skórka z eventu „Kto liże cukierki?” (Analiza 15): szara główka jak `owlSwatch`, w kapeluszu detektywa
 * ze wstążką i z postawionym kołnierzem prochowca — inline SVG 44 × 44.
 */
export function noirSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <circle cx="22" cy="25" r="16.5" fill="#87828f" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20 C17 15 9 16 9 24 C9 31 17 33 22 29 C27 33 35 31 35 24 C35 16 27 15 22 20 Z" fill="#dcd9e1"/>
    <path d="M17 34 H27 L24.5 41.4 H19.5 Z" fill="#f4f2f6"/>
    <path d="M6.4 31 L17.4 34.4 L20 41.6 Q10 40.4 6.4 31 Z M37.6 31 L26.6 34.4 L24 41.6 Q34 40.4 37.6 31 Z" fill="#cbc7d2" stroke="#3b2f4a" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="16" cy="24" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="28" cy="24" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="16.5" cy="24.4" r="2" fill="#3b2f4a"/>
    <circle cx="28.5" cy="24.4" r="2" fill="#3b2f4a"/>
    <path d="M20 28.4 L24 28.4 L22 32.4 Z" fill="#b3afbb" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12.6 14 C12.2 8 13.8 3 17 2.6 Q20 2.2 22 4.6 Q24 2.2 27 2.6 C30.2 3 31.8 8 31.4 14 Z" fill="#6b6675" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M12.4 10.6 Q22 14 31.6 10.6 L31.6 15 H12.4 Z" fill="#2f2b38"/>
    <path d="M3 15 Q2.2 12.4 6 12.4 Q22 18 38 12.4 Q41.8 12.4 41 15 Q32 20.2 22 20 Q12 20.2 3 15 Z" fill="#7a7584" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}

/**
 * Mała Sowa Alchemik — skórka z eventu „Eliksir Dobrego Hu-hu” (Analiza 16): liliowa główka z goglami na czole, peleryna
 * z gwiazdką-klamrą i kolorowe plamki — inline SVG 44 × 44.
 */
export function alchemikSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M9 16 L6 5 Q12 7 16 12 Z M35 16 L38 5 Q32 7 28 12 Z" fill="#8f73bd" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="22" cy="25" r="16.5" fill="#b59ad6" stroke="#3b2f4a" stroke-width="2.5"/>
    <ellipse cx="22" cy="37" rx="7" ry="4.4" fill="#fff6e3"/>
    <circle cx="20" cy="38.4" r="1.5" fill="#2fa84f"/><circle cx="24.4" cy="37.8" r="1.3" fill="#ff9fc4"/>
    <path d="M22 20 C17 15 9 16 9 24 C9 31 17 33 22 29 C27 33 35 31 35 24 C35 16 27 15 22 20 Z" fill="#ece2f8"/>
    <path d="M6.4 30.6 Q12 34.4 21 34 Q15.4 36.6 15.6 41 Q8.6 38.6 6.4 30.6 Z M37.6 30.6 Q32 34.4 23 34 Q28.6 36.6 28.4 41 Q35.4 38.6 37.6 30.6 Z" fill="#54479b" stroke="#3b2f4a" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="16" cy="24" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="28" cy="24" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.5"/>
    <circle cx="16.5" cy="24.4" r="2" fill="#3b2f4a"/>
    <circle cx="28.5" cy="24.4" r="2" fill="#3b2f4a"/>
    <path d="M20 28.2 L24 28.2 L22 31.8 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="m22 31.6 1 2 2.2 .3 -1.6 1.6 .4 2.2 -2 -1 -2 1 .4 -2.2 -1.6 -1.6 2.2 -.3 Z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="1" stroke-linejoin="round"/>
    <path d="M8 18.6 Q11 13.4 15 11.4 M36 18.6 Q33 13.4 29 11.4" fill="none" stroke="#3b2f4a" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M8 18.6 Q11 13.4 15 11.4 M36 18.6 Q33 13.4 29 11.4" fill="none" stroke="#8a5a3b" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="16.8" cy="10.8" r="4.9" fill="#d99a2b" stroke="#3b2f4a" stroke-width="1.6"/>
    <circle cx="27.2" cy="10.8" r="4.9" fill="#d99a2b" stroke="#3b2f4a" stroke-width="1.6"/>
    <circle cx="16.8" cy="10.8" r="2.9" fill="#8fe8cf" stroke="#3b2f4a" stroke-width="1.2"/>
    <circle cx="27.2" cy="10.8" r="2.9" fill="#8fe8cf" stroke="#3b2f4a" stroke-width="1.2"/>
  </svg>`;
}

/**
 * Mała Sowa Czarodziej — skórka z eventu „Listy z Wysokiej Dziupli” (Analiza 18): karmelowa główka w spiczastej czapce
 * z gwiazdką, okrągłych złotych okularach i szaliku w paski — inline SVG 44 × 44.
 */
export function czarodziejSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <circle cx="22" cy="25.4" r="16.2" fill="#c98f5c" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#f6dfba"/>
    <path d="M6.6 32 Q14 36.6 22 36.6 Q30 36.6 37.4 32 L38 36.6 Q31 42.4 22 42.4 Q13 42.4 6 36.6 Z" fill="#fff0d2" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9.4 33.8 L14.4 35.7 L13 41 L7.8 38 Z M19 36.5 H25 L25.4 42.2 H18.6 Z M29.6 35.7 L34.6 33.8 L36.2 38 L31 41 Z" fill="#a3324e"/>
    <circle cx="16" cy="24.4" r="5.2" fill="#ffffff" stroke="#3b2f4a" stroke-width="3.4"/><circle cx="28" cy="24.4" r="5.2" fill="#ffffff" stroke="#3b2f4a" stroke-width="3.4"/>
    <circle cx="16" cy="24.4" r="5.2" fill="none" stroke="#ffc933" stroke-width="1.6"/><circle cx="28" cy="24.4" r="5.2" fill="none" stroke="#ffc933" stroke-width="1.6"/>
    <circle cx="16.5" cy="24.8" r="2.2" fill="#3b2f4a"/><circle cx="28.5" cy="24.8" r="2.2" fill="#3b2f4a"/>
    <circle cx="17.3" cy="24" r=".8" fill="#ffffff"/><circle cx="29.3" cy="24" r=".8" fill="#ffffff"/>
    <path d="M20 29 L24 29 L22 32.6 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12.6 14.4 C15 10 17.4 5.6 20.4 3 C23.4 .8 28 .8 31 3.4 C29 3.6 27.8 4.4 27.8 5.4 C29.2 8 30.6 11 31.4 14.4 Z" fill="#3a4279" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M13.4 12 Q22 14.8 30.6 12 L31.6 15 H12.4 Z" fill="#a3324e"/>
    <path d="M3.4 16.4 Q2.6 13.8 6.4 13.6 Q22 19 37.6 13.6 Q41.4 13.8 40.6 16.4 Q32 21 22 20.8 Q12 21 3.4 16.4 Z" fill="#4d579b" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="m21 5.4 .9 1.8 2 .3 -1.5 1.4 .4 2 -1.8 -1 -1.8 1 .4 -2 -1.5 -1.4 2 -.3 Z" fill="#ffd23f"/>
  </svg>`;
}

/**
 * Mała Sowa Cyberpunk — skórka z eventu „Bunt Tostera 3000” (Analiza 19): fioletowa główka z różowym irokezem i świecącą
 * opaską na oczach — inline SVG 44 × 44.
 */
export function cyberpunkSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M13.6 12.6 L12.6 4.6 L17.4 7.2 L19.6 1 L22.8 6.4 L27 1.6 L27.6 7.4 L32 5 L30.4 12.6 Z" fill="#ff6fbe" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="22" cy="25.4" r="16.2" fill="#8f7fe0" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#e8e0ff"/>
    <path d="M7.4 32.4 Q14 37 20 37.4 L18 41.6 Q11 40.4 7.4 32.4 Z M36.6 32.4 Q30 37 24 37.4 L26 41.6 Q33 40.4 36.6 32.4 Z" fill="#4c4680" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M10.4 35.4 Q14 38 18 38.8 M33.6 35.4 Q30 38 26 38.8" fill="none" stroke="#ff7cc4" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="6.6" y="17.4" width="30.8" height="13.4" rx="6.7" fill="#28213f" stroke="#3b2f4a" stroke-width="1.8"/>
    <rect x="8.2" y="19" width="27.6" height="10.2" rx="5.1" fill="none" stroke="#6ff2e4" stroke-width="1.3"/>
    <circle cx="16" cy="24.2" r="4.4" fill="#ffffff"/><circle cx="28" cy="24.2" r="4.4" fill="#ffffff"/>
    <circle cx="16.5" cy="24.6" r="2.4" fill="#3b2f4a"/><circle cx="28.5" cy="24.6" r="2.4" fill="#3b2f4a"/>
    <circle cx="17.4" cy="23.7" r=".9" fill="#ffffff"/><circle cx="29.4" cy="23.7" r=".9" fill="#ffffff"/>
    <path d="M20 29.6 L24 29.6 L22 33.2 Z" fill="#ffb347" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
}

/**
 * Mała Sowa Postapo — skórka z eventu „Ostatnia czysta skarpetka” (Analiza 20): rozczochrana główka z plastrem i czerwoną
 * chustą — inline SVG 44 × 44.
 */
export function postapoSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M15 12.4 Q11.4 8.6 13 4.6 Q16.4 5.4 17.8 7.6 Q17.8 2.8 22 1.2 Q23.6 4 23 6.8 Q26.4 3.2 30.4 4.6 Q29.6 7.2 27.8 8.4 Q31.4 8.8 32.4 11.6 Z" fill="#7a5638" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="22" cy="25.4" r="16.2" fill="#c99a68" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#f7e4c2"/>
    <path d="M6.6 32 Q14 36.6 22 36.6 Q30 36.6 37.4 32 L37 36.8 Q30 41.8 22 41.8 Q14 41.8 7 36.8 Z" fill="#e0574a" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="13" cy="36.8" r="1" fill="#fff1d6"/><circle cx="19" cy="38.8" r="1" fill="#fff1d6"/><circle cx="25" cy="38.8" r="1" fill="#fff1d6"/><circle cx="31" cy="36.8" r="1" fill="#fff1d6"/>
    <circle cx="16" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/><circle cx="28" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/>
    <circle cx="16.5" cy="24.8" r="2.4" fill="#3b2f4a"/><circle cx="28.5" cy="24.8" r="2.4" fill="#3b2f4a"/>
    <circle cx="17.4" cy="23.9" r=".9" fill="#ffffff"/><circle cx="29.4" cy="23.9" r=".9" fill="#ffffff"/>
    <path d="M20 29 L24 29 L22 32.6 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="rotate(-22 30 13.6)"><rect x="25.6" y="11.6" width="8.8" height="4" rx="2" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="1.3"/><path d="M29 12.8 v1.6 M31 12.8 v1.6" stroke="#d69a6a" stroke-width=".9"/></g>
  </svg>`;
}

/**
 * Mały Sowiedźmin — skórka z eventu „Sowiedźmin i Potwór z Grządek” (Analiza 21): główka z białą kitką, plasterkiem
 * i rękojeściami dwóch mieczy — inline SVG 44 × 44.
 */
export function sowiedzminSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <g stroke="#3b2f4a" stroke-width="1.5" stroke-linejoin="round"><g transform="translate(36 16) rotate(31)"><rect x="-1.6" y="-10" width="3.2" height="9" rx="1" fill="#4d6fb0"/><rect x="-4.4" y="-3" width="8.8" height="2.8" rx="1.4" fill="#eef3ff"/><circle cx="0" cy="-11" r="2" fill="#eef3ff"/></g><g transform="translate(32 12.6) rotate(20)"><rect x="-1.6" y="-9" width="3.2" height="8" rx="1" fill="#8a4a3a"/><rect x="-4.4" y="-3" width="8.8" height="2.8" rx="1.4" fill="#b9bfd0"/><circle cx="0" cy="-10" r="2" fill="#e0b04a"/></g></g>
    <circle cx="22" cy="25.4" r="16.2" fill="#c9a582" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#fbeedb"/>
    <path d="M7.4 32.4 Q14 36.6 22 36.6 Q30 36.6 36.6 32.4 Q33 41.6 22 41.6 Q11 41.6 7.4 32.4 Z" fill="#5b4038" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19.4 37.4 l-.4 -2.4 1.8 1.2 h2.4 l1.8 -1.2 -.4 2.4 q.6 3 -2.6 3 q-3.2 0 -2.6 -3 Z" fill="#dfe6f5" stroke="#3b2f4a" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M17 10 C13.6 8 12.6 5 13.2 2 Q15.6 3.4 17.4 3 Q18.4 1 21 1.2 Q21.2 3 23 3.8 C25.8 5.2 25.6 8 24.6 10.4 Z M6.6 26 C5 16 11.4 9 22 9 C32.6 9 39 16 37.4 26 C38 29 37.4 31 36.4 32.4 C35.4 29.4 35.4 26.4 34.6 23.4 C33 19 30.6 16.6 27.8 15.4 Q24.6 14.6 22 16.8 Q19.4 14.6 16.2 15.4 C13.4 16.6 11 19 9.4 23.4 C8.6 26.4 8.6 29.4 7.6 32.4 C6.6 31 6 29 6.6 26 Z" fill="#f6f4fc" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17 9.8 Q21 11.2 24.8 9.8 L24.4 7.4 Q21 8.6 17.4 7.6 Z" fill="#a3324e"/>
    <circle cx="16" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/><circle cx="28" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/>
    <circle cx="16.5" cy="24.8" r="2.4" fill="#3b2f4a"/><circle cx="28.5" cy="24.8" r="2.4" fill="#3b2f4a"/>
    <circle cx="17.4" cy="23.9" r=".9" fill="#ffffff"/><circle cx="29.4" cy="23.9" r=".9" fill="#ffffff"/>
    <path d="M20 29 L24 29 L22 32.6 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="rotate(24 32 30.6)"><rect x="28.4" y="29" width="7.2" height="3.2" rx="1.6" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="1.1"/></g>
  </svg>`;
}

/**
 * Mała Sowa Duszkołap — skórka z eventu „Pogotowie Duszkowe”: błękitna główka z czołówką, kombinezonem i odkurzaczem babci
 * — inline SVG 44 × 44.
 */
export function duszkolapSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M31 8 Q34 3.4 38.6 6.4" fill="none" stroke="#3b2f4a" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 Q34 3.4 38.6 6.4" fill="none" stroke="#e8604a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M29 11 C29 7.4 32 6.4 35.4 6.4 C39.4 6.4 41.8 8.6 41.8 12.4 V24 H29 Z" fill="#4dbdb4" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="37" cy="12" r="1.5" fill="#ffc933" stroke="#3b2f4a" stroke-width=".9"/>
    <circle cx="22" cy="25.4" r="16.2" fill="#9cb9d3" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#f1f7ff"/>
    <path d="M7 32 Q14 36.8 22 36.8 Q30 36.8 37 32 Q33.6 41.6 22 41.6 Q10.4 41.6 7 32 Z" fill="#dcc084" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="14.4" cy="37.4" r="2.5" fill="#a3324e" stroke="#3b2f4a" stroke-width="1"/><path d="M13.2 38.8 V37 Q13.2 35.8 14.4 35.8 Q15.6 35.8 15.6 37 V38.8 Z" fill="#ffffff"/>
    <path d="M36.6 31.4 Q30 38 22.6 39.6" fill="none" stroke="#3b2f4a" stroke-width="4"/><path d="M36.6 31.4 Q30 38 22.6 39.6" fill="none" stroke="#aeb9cc" stroke-width="2" stroke-dasharray="1.6 1"/>
    <path d="M7 19.6 C11.6 12 17 10.6 22 10.6 C27 10.6 32.4 12 37 19.6" fill="none" stroke="#3b2f4a" stroke-width="4"/><path d="M7 19.6 C11.6 12 17 10.6 22 10.6 C27 10.6 32.4 12 37 19.6" fill="none" stroke="#e8604a" stroke-width="1.7"/>
    <circle cx="22" cy="10" r="4.6" fill="#5b5470" stroke="#3b2f4a" stroke-width="1.6"/><circle cx="22" cy="10" r="2.9" fill="#fff3b0" stroke="#ffc933" stroke-width="1"/>
    <circle cx="16" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/><circle cx="28" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/>
    <circle cx="16.5" cy="24.8" r="2.4" fill="#3b2f4a"/><circle cx="28.5" cy="24.8" r="2.4" fill="#3b2f4a"/>
    <circle cx="17.4" cy="23.9" r=".9" fill="#ffffff"/><circle cx="29.4" cy="23.9" r=".9" fill="#ffffff"/>
    <path d="M20 29 L24 29 L22 32.6 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
}

/**
 * Mała Sowa Zombie — skórka z eventu „Noc Żywych Warzyw”: zielona, niewyspana główka z opaską na czole, kiełkiem, plastrem
 * i piżamą w paski — inline SVG 44 × 44.
 */
export function zombieSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M22 11 Q21.4 7.6 22.4 5" fill="none" stroke="#3b2f4a" stroke-width="2.4" stroke-linecap="round"/><path d="M22.3 6 C17.6 6.4 14.4 4 14.8 .9 C18.6 .4 21.8 2.4 22.3 6 Z" fill="#7bc86c" stroke="#3b2f4a" stroke-width="1.4" stroke-linejoin="round"/><path d="M22.3 6 C22.4 2 25.6 -.2 29.4 .8 C29.8 4.4 26.6 6.8 22.3 6 Z" fill="#9be08a" stroke="#3b2f4a" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="22" cy="25.4" r="16.2" fill="#a3c48b" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 20.4 C17 15.4 9 16.4 9 24.4 C9 31.4 17 33.4 22 29.4 C27 33.4 35 31.4 35 24.4 C35 16.4 27 15.4 22 20.4 Z" fill="#eef6dc"/>
    <path d="M7 32 Q14 36.8 22 36.8 Q30 36.8 37 32 Q33.6 41.6 22 41.6 Q10.4 41.6 7 32 Z" fill="#cfe3f5" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M13 36 V39.4 M18 36.8 V41 M26 36.8 V41 M31 36 V39.4" stroke="#7fa9c9" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="39" r="1.3" fill="#ffd23f" stroke="#3b2f4a" stroke-width=".8"/>
    <path d="M7.4 19 C11.6 13 16.6 11.4 22 11.4 C27.4 11.4 32.4 13 36.6 19" fill="none" stroke="#3b2f4a" stroke-width="5.4"/><path d="M7.4 19 C11.6 13 16.6 11.4 22 11.4 C27.4 11.4 32.4 13 36.6 19" fill="none" stroke="#9b7fd0" stroke-width="2.8"/>
    <path d="M14.6 14 q1.8 1.8 3.8 .4 M25.6 14.4 q2 1.4 3.8 -.4" fill="none" stroke="#3b2f4a" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="16" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/><circle cx="28" cy="24.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/>
    <circle cx="16.4" cy="26" r="2.1" fill="#3b2f4a"/><circle cx="28.4" cy="26" r="2.1" fill="#3b2f4a"/>
    <path d="M11.2 24.6 A4.8 4.8 0 0 1 20.8 24.6 Z M23.2 23.6 A4.8 4.8 0 0 1 32.8 23.6 Z" fill="#84a86e" stroke="#3b2f4a" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M20 29 L24 29 L22 32.6 Z" fill="#f0a94a" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="rotate(24 32 31.4)"><rect x="28.4" y="29.8" width="7.2" height="3.2" rx="1.6" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="1.1"/></g>
  </svg>`;
}

/**
 * Mała Sowa Mistrz Gry — skórka z eventu „Krytyczne Hu-hu”: główka w kapturze ze złotą lamówką, zapinka z k20 i ołówek za
 * uchem — inline SVG 44 × 44.
 */
export function mistrzSwatch(className = "menu-shop-swatch") {
  return `<svg class="${className}" viewBox="0 0 44 44" aria-hidden="true">
    <path d="M12 13 L6 4 Q13.4 4.4 18 8.6 Z M32 13 L38 4 Q30.6 4.4 26 8.6 Z" fill="#6f2038" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="22" cy="25" r="16.6" fill="#8a2c46" stroke="#3b2f4a" stroke-width="2.5"/>
    <path d="M22 11.6 C31 11.6 36.4 16 36.4 22.4 C36.4 29.6 31.6 32.6 27.8 32.6 C25 32.6 23.2 31.2 22 30 C20.8 31.2 19 32.6 16.2 32.6 C12.4 32.6 7.6 29.6 7.6 22.4 C7.6 16 13 11.6 22 11.6 Z" fill="#d9a1ad"/>
    <path d="M22 18.4 C17 13.8 9.4 15 9.4 22.8 C9.4 29.8 17 31.6 22 27.8 C27 31.6 34.6 29.8 34.6 22.8 C34.6 15 27 13.8 22 18.4 Z" fill="#fdeef0"/>
    <path d="M7.4 24 C6.4 16.4 13 11 22 11 C31 11 37.6 16.4 36.6 24" fill="none" stroke="#3b2f4a" stroke-width="3.4" stroke-linecap="round"/><path d="M7.4 24 C6.4 16.4 13 11 22 11 C31 11 37.6 16.4 36.6 24" fill="none" stroke="#ffc933" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M22 31.4 L26 33.7 V38.3 L22 40.6 L18 38.3 V33.7 Z" fill="#f0b429" stroke="#3b2f4a" stroke-width="1.4" stroke-linejoin="round"/><path d="M22 33.4 L24.6 37.8 H19.4 Z" fill="#ffe08a" stroke="#3b2f4a" stroke-width=".9" stroke-linejoin="round"/>
    <g transform="rotate(-26 34 11)" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"><path d="M29 9.6 H39.6 V12.8 H29 L26 11.2 Z" fill="#ffd23f"/><path d="M37 9.6 H40 Q41 11.2 40 12.8 H37 Z" fill="#ff9fb2"/></g>
    <circle cx="16" cy="23.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/><circle cx="28" cy="23.4" r="4.6" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.4"/>
    <circle cx="16.5" cy="23.8" r="2.4" fill="#3b2f4a"/><circle cx="28.5" cy="23.8" r="2.4" fill="#3b2f4a"/>
    <circle cx="17.4" cy="22.9" r=".9" fill="#ffffff"/><circle cx="29.4" cy="22.9" r=".9" fill="#ffffff"/>
    <path d="M20 27.4 L24 27.4 L22 30.8 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
}
