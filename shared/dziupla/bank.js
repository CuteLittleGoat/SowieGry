// Sowi Bank w Sowiej Dziupli (Analiza 7b, rozdz. 6 i 7.6; etap W4): okienko „Sowi Bank: wpłynęło… 🎉” po doładowaniu
// przez Koziego Admina (pokazane raz — profil zapamiętuje czas ostatnio pokazanego doładowania `shop.bank.widziane`),
// ulotka „Oferta dnia” na tablicy korkowej i poziom VIP przy liczniku Wypluffków. Czyste funkcje i jeden zapis profilu.
import { SAVE_DELAY_MS, shopState } from "../meta/shop.js";
import { DAILY_DISCOUNT, itemById } from "../meta/wypluffki.js";

/**
 * Doładowanie do pokazania: `wallet.ostatnieDoladowanie` ({ kwota, notka, kod, at }) nowsze niż `shop.bank.widziane`
 * w profilu → to doładowanie, inaczej null. Czas 0 (zapis jeszcze w drodze) — jeszcze nie.
 */
export function topUpNotice(wallet, profile = {}) {
  const last = wallet?.ostatnieDoladowanie;
  if (!last || !(Number(last.kwota) > 0) || !(Number(last.at) > 0)) return null;
  const seen = Number(profile?.shop?.bank?.widziane) || 0;
  return Number(last.at) > seen ? last : null;
}

/** Zapamiętuje pokazane doładowanie (`at`) w profilu — okienko nie wróci na tym ani na innym telefonie. */
export function markNoticeSeen(cloud, at) {
  cloud?.updateProfile?.(
    (profile) => {
      const state = shopState(profile);
      const bank = state.bank && typeof state.bank === "object" ? state.bank : {};
      state.bank = { ...bank, widziane: Math.max(Number(bank.widziane) || 0, Number(at) || 0) };
      profile.shop = state;
    },
    { delayMs: SAVE_DELAY_MS },
  );
}

/** Tytuł okienka „wpłynęło…” (od zadania 6.12 bez emoji 🎉 na końcu — sam napis). */
export const noticeTitle = (notice) =>
  `Sowi Bank: wpłynęło ${new Intl.NumberFormat("pl-PL").format(notice.kwota)} Wypluffków!`;

/** Ulotka na tablicy: { id, label, text } oferty dnia albo null. */
export function flyerFor(offerId) {
  const entry = itemById(offerId);
  if (!entry) return null;
  return { id: entry.id, label: entry.label, text: `OFERTA DNIA −${DAILY_DISCOUNT}%` };
}
