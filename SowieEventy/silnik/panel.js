// Sowie Eventy — karta w panelu admina (Analiza 15, rozdz. 6): lista eventów ze stanem i przyciski „Włącz”, „Wyłącz”
// i „Powtórz od nowa”. Zapis robi `SowieCloud.eventy` (sowiegry/meta), a potwierdzenia i komunikaty — Admin/admin.js.
// Postępu gracza panel nigdy nie zmienia: powtórka to nowy numer edycji, więc zdobyty strój zostaje.
// Naraz trwa jeden event: dopóki któryś jest włączony, przyciski pozostałych są zablokowane (uwaga K23).
import { EVENTY, eventById } from "../rejestr.js";
import { brakujaceNagrody, moznaWlaczyc, stanSprawy } from "./stan.js";

const dzien = (ms) => new Date(ms).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });

// Zdanie o edycji i postępie gracza (profil z chwili otwarcia panelu).
function opis(event, cloud, stan, edycja) {
  if (!edycja) return "Jeszcze nie był włączony.";
  const sprawa = stanSprawy(event, cloud.profile(), edycja);
  const postep = sprawa.final
    ? `${event.panel.rozwiazal} ${dzien(sprawa.final)}.`
    : sprawa.start
      ? `Gracz ma ${sprawa.ile} z ${sprawa.wszystkie} ${event.panel.czego}.`
      : event.panel.nieprzyjal;
  const od = Number(stan.od[event.id]);
  return `Edycja ${edycja}${od ? `, włączona ${dzien(od)}` : ""}. ${postep}`;
}

/** Treść karty „Sowie Eventy”: każdy event ze stanem, opisem i przyciskami. */
export function eventyHtml(cloud) {
  const stan = cloud.eventy.stan();
  const trwa = eventById(stan.aktywny);
  return EVENTY.map((event) => {
    const wlaczony = stan.aktywny === event.id;
    const edycja = stan.edycje[event.id] || 0;
    const gotowy = moznaWlaczyc(event, cloud);
    const status = wlaczony ? "włączony" : gotowy ? "wyłączony" : "w przygotowaniu";
    const blokada = trwa && !wlaczony ? trwa.nazwa : "";
    const przycisk = (akcja, tekst, klasa = "") =>
      `<button type="button" class="admin-button${klasa}" data-action="${akcja}" data-event="${event.id}"${blokada ? " disabled" : ""}>${tekst}</button>`;
    const przyciski = [
      wlaczony ? przycisk("event-wylacz", "Wyłącz", " is-secondary") : gotowy ? przycisk("event-wlacz", "Włącz") : "",
      gotowy && edycja ? przycisk("event-powtorz", "Powtórz od nowa", " is-secondary") : "",
    ].join("");
    return `<li class="admin-item" data-event-wiersz="${event.id}"><span><strong>${event.nazwa}</strong> <span class="admin-status"${wlaczony ? ' data-status="wlaczony"' : ""} data-event-status>${status}</span></span>
      <span data-event-opis>${event.gosc}. ${opis(event, cloud, stan, edycja)}${brakujaceNagrody(cloud.profile(), event).length ? "" : ` ${event.panel.zdobyte}`}</span>
      ${przyciski && blokada ? `<span class="admin-hint" data-event-blokada>Najpierw wyłącz „${blokada}”.</span>` : ""}
      ${przyciski ? `<span class="admin-row">${przyciski}</span>` : ""}</li>`;
  }).join("");
}

/** Akcje przycisków karty dla Admin/admin.js: każda pyta o potwierdzenie i zwraca wynik zapisu. */
export function akcjeEventow({ cloud, askConfirm }) {
  const zapytaj = (button, { text, confirmLabel, danger = false, zapis, success }) => {
    const event = eventById(button.dataset.event);
    if (!event) return;
    askConfirm({
      text: text(event),
      confirmLabel,
      danger,
      run: async () => ({ result: await zapis(event.id), success: (result) => success(event, result) }),
    });
  };
  return {
    "event-wlacz": (button) =>
      zapytaj(button, {
        text: (event) => `Włączyć event „${event.nazwa}”? Gracz zobaczy go od razu.`,
        confirmLabel: "Tak, włącz",
        zapis: (id) => cloud.eventy.wlacz(id),
        success: (event, { edycja }) => `Włączono „${event.nazwa}” (edycja ${edycja}).`,
      }),
    "event-wylacz": (button) =>
      zapytaj(button, {
        text: (event) =>
          `Wyłączyć event „${event.nazwa}”? ${event.panel.wylaczenie} — „Włącz” wróci do tego samego miejsca.`,
        confirmLabel: "Tak, wyłącz",
        zapis: () => cloud.eventy.wylacz(),
        success: (event) => `Wyłączono „${event.nazwa}”.`,
      }),
    "event-powtorz": (button) =>
      zapytaj(button, {
        text: (event) => event.panel.powtorka,
        confirmLabel: "Tak, powtórz",
        danger: true,
        zapis: (id) => cloud.eventy.powtorz(id),
        success: (event, { edycja }) => `„${event.nazwa}” zaczyna się od nowa (edycja ${edycja}).`,
      }),
  };
}
