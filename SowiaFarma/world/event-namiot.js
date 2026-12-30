// Sowia Farma — namiot przychodni „Anty-Bul” z Sowiego Eventu „Noc Żywych Warzyw”: miejsce na mapie, kto przy nim stoi i jak
// zaspane warzywa spacerują po ścieżce. Czyste funkcje (testy jednostkowe); rysowanie i stuknięcia są w ui/event-namiot.js.

/**
 * Kafelki namiotu i gości (stuknięcie otwiera okno), miejsce lądowania Sówki i środki rysunków. To samo miejsce co portal
 * Sowiedźmina (dwa eventy nigdy nie trwają naraz).
 */
export const NAMIOT = Object.freeze({
  tiles: Object.freeze([
    [3, 21],
    [3, 22],
    [4, 21],
    [4, 22],
    [5, 21],
    [5, 22],
    [6, 22],
  ]),
  stand: Object.freeze([7, 22]),
  plotno: Object.freeze({ x: 4.5, y: 21.55, w: 2.9 }),
  gosc: Object.freeze({ x: 3.6, y: 22.35, w: 1.3 }),
  lekarz: Object.freeze({ x: 5.45, y: 22.3, w: 1.25 }),
  koza: Object.freeze({ x: 6.6, y: 22.5, w: 1.25 }),
});

export const onNamiot = (scene, x, y) =>
  scene.kind === "farma" && NAMIOT.tiles.some(([nx, ny]) => nx === x && ny === y);

/** Spacer po dolnym rzędzie ścieżki: od–do (kafelki), szybkość (kafelki na sekundę) i przesunięcie w czasie. */
export const SPACER = Object.freeze({
  od: 7,
  do: 21,
  y: 15.1,
  w: 1.05,
  spacerowicze: Object.freeze([
    Object.freeze({ szybkosc: 0.42, start: 4, dy: 0 }),
    Object.freeze({ szybkosc: 0.33, start: 26, dy: 0.22 }),
    Object.freeze({ szybkosc: 0.5, start: 47, dy: -0.12 }),
  ]),
});
// Co ile sekund spacerowicz coś mówi i jak długo widać dymek.
const DYMEK = Object.freeze({ co: 11, trwa: 3.4 });

/**
 * Spacerowicz `numer` w chwili `czas` (s): { x, y, wLewo, obrot (zataczanie się), podskok (0–1, tylko zdrowy), slowo — numer
 * dymka albo −1 }. Chodzi tam i z powrotem; zdrowy maszeruje szybciej i podskakuje.
 */
export function spacerAt(numer, czas, { zdrowy = false } = {}) {
  const { szybkosc, start, dy } = SPACER.spacerowicze[numer];
  const dlugosc = SPACER.do - SPACER.od;
  const droga = ((czas + start) * szybkosc * (zdrowy ? 1.8 : 1)) % (dlugosc * 2);
  const wLewo = droga > dlugosc;
  const chwila = (czas + start * 1.7) % DYMEK.co;
  return {
    x: SPACER.od + (wLewo ? dlugosc * 2 - droga : droga),
    y: SPACER.y + dy,
    wLewo,
    obrot: zdrowy ? 0 : Math.sin((czas + start) * 2.6) * 0.13,
    podskok: zdrowy ? Math.abs(Math.sin((czas + start) * 5)) : 0,
    slowo: chwila < DYMEK.trwa ? Math.floor((czas + start * 1.7) / DYMEK.co) + numer : -1,
  };
}
