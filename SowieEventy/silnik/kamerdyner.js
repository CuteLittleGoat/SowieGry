// Sowie Eventy — części rysunku Kozy Kamerdyner, wspólne dla eventów „Sowiedźmin i Potwór z Grządek” i „Noc Żywych Warzyw”
// (siatka 128 × 128). W obu jest jedyną czarno-białą postacią, dlatego paleta `S` to same szarości. Event Noir ma własny
// rysunek. Kolejność składania: ręce, frak, głowa z oczami i pyskiem, rękawiczki.

const K = "#3b2f4a";
export const S = Object.freeze({
  noc: "#2f2b38",
  ciemny: "#4a4554",
  grafit: "#565161",
  sredni: "#87828f",
  jasny: "#b5b1bd",
  mgla: "#dcd9e1",
  papier: "#f4f2f6",
});
export const glowaKozy = (oczy, pysk) => `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M51 27 C41 22 37 11 42 2 C46 10 53 14 59 22 Z" fill="${S.sredni}"/><path d="M77 27 C87 22 91 11 86 2 C82 10 75 14 69 22 Z" fill="${S.sredni}"/>
    <path d="M42 41 C29 33 18 36 14 45 C22 53 35 53 43 49 Z" fill="${S.mgla}"/><path d="M86 41 C99 33 110 36 114 45 C106 53 93 53 85 49 Z" fill="${S.mgla}"/>
    <path d="M64 19 C82 19 91 32 89 47 C87 62 77 71 64 71 C51 71 41 62 39 47 C37 32 46 19 64 19 Z" fill="${S.papier}"/></g>
  <path d="M55 21 Q58 30 63 27 Q66 33 72 22 Q64 16 55 21 Z" fill="${S.mgla}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="64" cy="58" rx="14.5" ry="9.5" fill="${S.mgla}"/>
  <path d="M59.5 54 l1.6 2 M68.5 54 l-1.6 2" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="46.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/><ellipse cx="81.5" cy="54.5" rx="4.6" ry="3" fill="${S.jasny}"/>${oczy}${pysk}`;
export const FRAK = `<g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M50 112 V122 H60 V112 Z M68 112 V122 H78 V112 Z" fill="${S.noc}"/><path d="M43 78 C35 88 33 104 37 116 H91 C95 104 93 88 85 78 Q64 69 43 78 Z" fill="${S.grafit}"/>
    <path d="M52 76 L64 108 L76 76 Q64 71 52 76 Z" fill="${S.papier}" stroke-width="3"/></g><circle cx="64" cy="93" r="1.9" fill="${K}"/><circle cx="64" cy="100" r="1.9" fill="${K}"/>
  <path d="M58 70 Q64 84 70 70 Z" fill="${S.papier}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M64 83 L50 76 V90 Z M64 83 L78 76 V90 Z" fill="${S.noc}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="64" cy="83" r="3.4" fill="${S.ciemny}" stroke="${K}" stroke-width="2"/>`;
export const reka = (d) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${S.grafit}" stroke-width="7" stroke-linecap="round"/>`;
export const rekawiczka = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="6.6" fill="#ffffff" stroke="${K}" stroke-width="3"/><path d="M${x - 2} ${y + 1} v3 M${x + 2} ${y + 1} v3" stroke="${S.jasny}" stroke-width="1.6" stroke-linecap="round"/>`;
export const oczyKozy = (dx, r = 5.4) =>
  `<circle cx="53" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="75" cy="44" r="8.4" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="${53 + dx}" cy="44.6" r="${r}" fill="${K}"/><circle cx="${75 + dx}" cy="44.6" r="${r}" fill="${K}"/><circle cx="${54.8 + dx}" cy="42.4" r="1.9" fill="#fff"/><circle cx="${76.8 + dx}" cy="42.4" r="1.9" fill="#fff"/>`;
// Język wyciągnięty w bok, na liść sałaty (rysowany nad główką).
export const JEZYK = `<path d="M58 62 Q64 66 70 62 Q70 74 60 82 Q50 88 46 81 Q44 74 52 71 Q57 68 58 62 Z" fill="${S.sredni}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M63 66 Q62 74 53 79" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`;
export const SZCZESLIWE_OCZY = `<path d="M46 46 Q53 37 60 46 M68 46 Q75 37 82 46" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
export const USMIECH = `<path d="M57 61 Q64 69 71 61" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
