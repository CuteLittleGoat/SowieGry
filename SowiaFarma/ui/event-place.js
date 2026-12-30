// Sowia Farma — miejsce Sowiego Eventu na mapie: portal Sowiedźmina (ui/event-portal.js, `event.portal === true`) albo namiot
// „Anty-Bul” (ui/event-namiot.js, `event.portal === "namiot"`). Oba moduły mają te same funkcje; działa ten, którego event trwa,
// a bez eventu żaden nic nie robi. Nowe miejsce eventu: moduł z tymi samymi nazwami i wpis w `miejsca`.
import { createEventNamiot } from "./event-namiot.js";
import { createEventPortal } from "./event-portal.js";

/** createEventPlace(host) — `host` opisany w ui/event-portal.js; funkcje jak w `createEventPortal`. */
export function createEventPlace(host) {
  const portal = createEventPortal(host);
  const miejsca = { namiot: createEventNamiot(host) };
  let teraz = portal;
  const funkcja =
    (nazwa) =>
    (...dane) =>
      teraz[nazwa](...dane);
  return Object.freeze({
    odswiez() {
      teraz = miejsca[host.tropy.portal()?.event.portal] || portal;
      for (const miejsce of [portal, ...Object.values(miejsca)]) miejsce.odswiez();
    },
    ...Object.fromEntries(
      Object.keys(portal)
        .filter((nazwa) => nazwa !== "odswiez")
        .map((nazwa) => [nazwa, funkcja(nazwa)]),
    ),
  });
}
