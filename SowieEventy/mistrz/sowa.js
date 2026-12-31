// Event „Krytyczne Hu-hu” — sowa w przebraniu (128 × 128, proporcje Sówki): wspólny rysunek wszystkich bohaterów i postaci
// spotykanych w przygodach. Stroje bohaterów: bohaterowie.js i bohaterowie-dodatku.js, postacie: sceny-przygod.js
// i sceny-dodatku.js.

const K = "#3b2f4a";
export const linia = (grubosc = 3) =>
  `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

const BIALKA = `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>`;
const OCZY = Object.freeze({
  zwykla: `${BIALKA}<circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/><circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
  <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zdziwiona: `${BIALKA}<circle cx="46" cy="57" r="5" fill="${K}"/><circle cx="82" cy="57" r="5" fill="${K}"/><circle cx="47.8" cy="55" r="1.8" fill="#fff"/><circle cx="83.8" cy="55" r="1.8" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
  spi: `<path d="M35 56 Q46 66 57 56 M71 56 Q82 66 93 56" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
});
const stopa = (x) =>
  `<path d="M${x} 121 Q${x - 1} 113 ${x + 8} 111 Q${x + 17} 113 ${x + 16} 121 Q${x + 13} 124 ${x + 11} 121 Q${x + 8} 124 ${x + 5} 121 Q${x + 2} 124 ${x} 121 Z" fill="#f59e3b" ${linia(3.5)}/>`;

/**
 * Sowa w przebraniu; mina: zwykla, zdziwiona, zadowolona, spi. `piora`, `uszy`, `twarz`, `skrzydla` — kolory; `za` — rysunek za plecami, `stroj` — na brzuchu,
 * `glowa` — czapka i to, co na głowie (nad oczami), `przed` — rzeczy trzymane przed sobą.
 */
export function sowa(
  { piora, uszy, twarz, skrzydla, za = "", stroj = "", glowa = "", przed = "", bezUszu = false },
  mina = "zwykla",
) {
  const S = `fill="${skrzydla}" ${linia(4)}`;
  return `${za}${stopa(42)}${stopa(70)}
    ${bezUszu ? "" : `<path d="M36 46 L21 24 Q38 25 52 35 Z M92 46 L107 24 Q90 25 76 35 Z" fill="${uszy}" ${linia(4)}/>`}
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="${piora}" ${linia(4)}/>
    <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="${twarz}"/>
    ${stroj}<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${S}/>
    ${OCZY[mina] || OCZY.zwykla}<ellipse cx="35" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/><ellipse cx="93" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/>
    <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" ${linia(3)}/>${glowa}${przed}`;
}
/** Ubranie od szyi w dół, w jednym kolorze. */
export const ubranie = (kolor, dodatki = "") =>
  `<path d="M23 78 C34 87 48 91 64 91 C80 91 94 87 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="${kolor}" ${linia(3)}/>${dodatki}`;
