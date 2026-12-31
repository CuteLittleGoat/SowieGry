// Sowie Eventy — część widoczna tylko w Dziupli: fabuła, rysunki i finał każdego eventu. Gry nie wczytują tego pliku na
// starcie (potrzebują tylko rejestr.js; okno kociołka na Farmie bierze go dopiero po stuknięciu), więc duże rysunki nie
// obciążają ich startu.
// Nowy event: jeden wpis z tymi samymi nazwami — FABULA; rysunki oknoGoscia, scena, portret, DOWODY, pieczatka; finał
// { wybor, podlacz } (silnik/podejrzani.js opisuje, co ma robić); `style` — adres własnego arkusza stylów, gdy jest;
// `okno` — własne okno rzeczy eventu w grze zamiast listy zadań (silnik/zbiory.js); `lowy` — widok zadania robionego
// w Dziupli (rodzaj `lowy`, silnik/dziupla.js); `sesja` — to samo dla przygody przy stole (rodzaj `sesja`).
import { FABULA as fabulaAlchemik } from "./alchemik/fabula.js";
import { FIOLKI as finalAlchemik } from "./alchemik/final.js";
import * as grafikiAlchemik from "./alchemik/grafiki.js";
import { FABULA as fabulaCyberpunk } from "./cyberpunk/fabula.js";
import { HASLO as finalCyberpunk } from "./cyberpunk/final.js";
import * as grafikiCyberpunk from "./cyberpunk/grafiki.js";
import { FABULA as fabulaCzarodziej } from "./czarodziej/fabula.js";
import { ZAKLECIA as finalCzarodziej } from "./czarodziej/final.js";
import * as grafikiCzarodziej from "./czarodziej/grafiki.js";
import { FABULA as fabulaDuszki } from "./duszki/fabula.js";
import { BUURMISTRZ as finalDuszki } from "./duszki/final.js";
import * as grafikiDuszki from "./duszki/grafiki.js";
import { lowyNaStrychu } from "./duszki/strych.js";
import { FABULA as fabulaMistrz } from "./mistrz/fabula.js";
import { KALENDARZ as finalMistrz } from "./mistrz/final.js";
import * as grafikiMistrz from "./mistrz/grafiki.js";
import { sesjaPrzyStole } from "./mistrz/stol.js";
import { FABULA as fabulaNoir } from "./noir/fabula.js";
import * as grafikiNoir from "./noir/grafiki.js";
import { FABULA as fabulaPostapo } from "./postapo/fabula.js";
import { SKARPETKI as finalPostapo } from "./postapo/final.js";
import * as grafikiPostapo from "./postapo/grafiki.js";
import { oknoWanny } from "./postapo/wanna.js";
import { PODEJRZANI as finalNoir } from "./silnik/podejrzani.js";
import { FABULA as fabulaSowiedzmin } from "./sowiedzmin/fabula.js";
import { WYROK as finalSowiedzmin } from "./sowiedzmin/final.js";
import * as grafikiSowiedzmin from "./sowiedzmin/grafiki.js";
import { oknoPortalu } from "./sowiedzmin/portal.js";
import { FABULA as fabulaZombie } from "./zombie/fabula.js";
import { UMOWA as finalZombie } from "./zombie/final.js";
import * as grafikiZombie from "./zombie/grafiki.js";
import { oknoNamiotu } from "./zombie/namiot.js";

const SCENY = Object.freeze({
  noir: Object.freeze({ fabula: fabulaNoir, grafiki: grafikiNoir, final: finalNoir }),
  alchemik: Object.freeze({
    fabula: fabulaAlchemik,
    grafiki: grafikiAlchemik,
    final: finalAlchemik,
    style: new URL("./alchemik/alchemik.css", import.meta.url).href,
  }),
  czarodziej: Object.freeze({
    fabula: fabulaCzarodziej,
    grafiki: grafikiCzarodziej,
    final: finalCzarodziej,
    style: new URL("./czarodziej/czarodziej.css", import.meta.url).href,
  }),
  cyberpunk: Object.freeze({
    fabula: fabulaCyberpunk,
    grafiki: grafikiCyberpunk,
    final: finalCyberpunk,
    style: new URL("./cyberpunk/cyberpunk.css", import.meta.url).href,
  }),
  postapo: Object.freeze({
    fabula: fabulaPostapo,
    grafiki: grafikiPostapo,
    final: finalPostapo,
    okno: oknoWanny,
    style: new URL("./postapo/postapo.css", import.meta.url).href,
  }),
  sowiedzmin: Object.freeze({
    fabula: fabulaSowiedzmin,
    grafiki: grafikiSowiedzmin,
    final: finalSowiedzmin,
    okno: oknoPortalu,
    style: new URL("./sowiedzmin/sowiedzmin.css", import.meta.url).href,
  }),
  duszki: Object.freeze({
    fabula: fabulaDuszki,
    grafiki: grafikiDuszki,
    final: finalDuszki,
    lowy: lowyNaStrychu,
    style: new URL("./duszki/duszki.css", import.meta.url).href,
  }),
  zombie: Object.freeze({
    fabula: fabulaZombie,
    grafiki: grafikiZombie,
    final: finalZombie,
    okno: oknoNamiotu,
    style: new URL("./zombie/zombie.css", import.meta.url).href,
  }),
  mistrz: Object.freeze({
    fabula: fabulaMistrz,
    grafiki: grafikiMistrz,
    final: finalMistrz,
    sesja: sesjaPrzyStole,
    style: new URL("./mistrz/mistrz.css", import.meta.url).href,
  }),
});

/** { fabula, grafiki, final, style?, okno?, lowy?, sesja? } eventu albo null. */
export const scenyEventu = (id) => (Object.hasOwn(SCENY, id) ? SCENY[id] : null);
