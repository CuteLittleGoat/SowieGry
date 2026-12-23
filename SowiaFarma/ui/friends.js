// Sowia Farma — arkusze przyjaźni (etap 3, P2–P3; Analiza 9, rozdz. 10.5): „Rozmowa” (stuknięcie mieszkańca na ulicy
// Sowiogrodu albo Henia w wodzie), „Prezent dla …” (wybór z plecaka) z reakcją i księga „Przyjaciele” (z mapy
// i z rozmowy). Rozmowa: portret (ten sam rysunek co na ulicy), imię i miejsce, rząd 10 kwiatków z płatkami, dymek dnia
// (sim/friends.js, `dialogueOf`), przy pierwszej rozmowie danego dnia „+1 płatek”. Przyciski: „Daj prezent” (raz
// dziennie — potem nieaktywny „Dziś już był prezent”), „Sklep” (sklepikarze; Henio — „Targ”), „Przyjaciele”,
// „Zamknij”. Prezent: rzeczy z plecaka, które można podarować, w grupach jak w plecaku; odkryte gusta oznaczone
// (serduszko — uwielbia, uśmiech — lubi, szara chmurka — nie lubi); stuknięcie „Daj” oddaje jedną sztukę → reakcja:
// dymek, „+3 płatki”, płatki nad postacią (main.js — `onGift`), nowy kwiatek, odkrycie zapisane w księdze. Księga:
// kafelek każdej osoby — portret, kwiatki, urodziny, dzisiejsza rozmowa i prezent, odkryte gusta („?” — jeszcze nie),
// następna nagroda, a u kózek — czy są dziś w mieście; osoby, których Sówka jeszcze nie zna (zamknięty sklep), mają
// zarys i „Poznasz ją, gdy…”. Ikonki — rysowane SVG (ui/friend-icons.js), bez emoji. Okna jak reszta Farmy.
// Od P5a — wędrowni goście: w rozmowie przycisk „Kram” (okno kramu — od P5b-1 z towarem gościa: sim/kram.js), w księdze
// osobna część „Wędrowni goście” (kiedy gość przyjedzie albo do kiedy zostanie).
import { dziupaki, plural, reasonText } from "../config.js";
import {
  FRIENDS,
  FRIEND_GENITIVE,
  FRIEND_IDS,
  MAX_FLOWERS,
  REWARD_TEXT,
  UNIQUE_REWARDS,
  VISITOR_IDS,
} from "../data/friends.js";
import { STALLS } from "../data/visitors.js";
import { DECOR_PLACES, itemInfo } from "../data/items.js";
import { SHOPS } from "../data/npcs.js";
import { portraitCanvas } from "../render/portraits.js";
import { canAdd, groupItems } from "../sim/bag.js";
import { concert, concertTiles, kramBuy, kramBuyDecor, kramOffers, kramPerk, kramSell } from "../sim/kram.js";
import { nextVisitFor } from "../sim/visitors.js";
import {
  baseKey,
  daysToBirthday,
  daysToVisit,
  dialogueOf,
  fading,
  flowersOf,
  friendHere,
  friendMet,
  giftable,
  giftedToday,
  giveGift,
  hasReward,
  isBirthday,
  byLetter,
  missesGift,
  nextThreshold,
  perkActive,
  perkPaused,
  petalsOf,
  reactionOf,
  talk,
  talkedToday,
  tastesOf,
  visitorIds,
} from "../sim/friends.js";
import {
  askIcon,
  balloonIcon,
  checkIcon,
  cloudIcon,
  flowerIcon,
  flowerRow,
  frameIcon,
  giftIcon,
  heartIcon,
  noteIcon,
  smileIcon,
  wagonIcon,
} from "./friend-icons.js";
import { iconElement, iconRatio } from "./icons.js";
import { button, el, finishRow } from "./sheets.js";
import { SEASON_GENITIVE, birthdayDate } from "./texts.js";

export { SEASON_GENITIVE };
// Imiona w dopełniaczu — z katalogu (data/friends.js, `FRIEND_GENITIVE`).
export const GENITIVE = FRIEND_GENITIVE;
const PORTRAIT_PX = Object.freeze({ talk: 72, book: 52 });
const ITEM_PX = Object.freeze({ gift: 40, taste: 24 });
// Gusta w arkuszu prezentu i w księdze: ikonka, słowo i dźwięk reakcji.
export const TASTE = Object.freeze({
  loved: { icon: heartIcon, word: "uwielbia", label: "Uwielbia", sound: "lisc-zloty" },
  liked: { icon: smileIcon, word: "lubi", label: "Lubi", sound: "zbior" },
  neutral: { icon: flowerIcon, word: "", label: "", sound: "klik" },
  disliked: { icon: cloudIcon, word: "nie lubi", label: "Nie lubi", sound: "puf" },
});
// Wygląd reakcji na prezent (niespodzianka wygląda jak „uwielbia”).
const tasteOf = (reaction) => TASTE[reaction === "secret" ? "loved" : reaction] || TASTE.neutral;
const REASONS = Object.freeze({
  "juz-dzis": "Dziś już był prezent — jutro znowu!",
  brak: "Nie masz już tego w plecaku.",
  "nie-na-prezent": "Tego nie da się podarować.",
  "nie-ma": "Tej osoby nie ma dziś w Sowiogrodzie.",
  nieznany: "Nie ma takiej osoby.",
});

/** Węzeł HTML z tekstu SVG (ikonki z ui/friend-icons.js). */
function svgNode(markup, className = "farma-svg") {
  const node = el("span", className);
  node.innerHTML = markup;
  return node;
}

/** Urodziny do księgi: „Urodziny: 7. dzień lata · za 12 dni” albo „· dziś!”. */
export function birthdayText(id, day) {
  if (!FRIENDS[id]?.birthday) return "";
  const left = daysToBirthday(id, day);
  const when = left === 0 ? "dziś!" : `za ${left} ${plural(left, ["dzień", "dni", "dni"])}`;
  return `Urodziny: ${birthdayDate(id)} · ${when}`;
}

/** Co daje nagroda za próg `threshold` u osoby `id` (do księgi). */
export function rewardText(id, threshold) {
  const reward = FRIENDS[id]?.rewards?.[threshold];
  if (!reward) return "";
  if (reward.kind === "wyjatkowa") return UNIQUE_REWARDS[reward.unique] || "";
  if (reward.kind === "znizka") {
    if (reward.sells) return `${FRIENDS[id].short} płaci ${reward.percent}% więcej za plony`;
    return `Zniżka ${reward.percent}% — ${SHOPS[reward.shop]?.name || ""}`;
  }
  return REWARD_TEXT[reward.kind] || "";
}

/**
 * Zapowiedź nagrody po nowym progu (wynik `befriend`): progi 2 / 4 / 6 (P4a), 8 (odwiedziny, P4b) i wyjątkowe nagrody
 * za 10 kwiatków już w grze (P4b-2) — „Jutro rano list od Klementyny!”; pozostałe wyjątkowe — nagroda czeka.
 */
export function thresholdNote(id, result) {
  const letter = (result?.thresholds || []).some((need) => byLetter(FRIENDS[id]?.rewards?.[need]));
  return letter
    ? `Jutro rano list od ${GENITIVE[id]} — nagroda za przyjaźń!`
    : `${FRIENDS[id]?.short || ""} ma dla Ciebie nagrodę za przyjaźń — poczeka na Ciebie, wkrótce otwarcie!`;
}

// Nagrody „na co dzień” (P4c): działają, póki osoba ma tyle kwiatków co próg — po spadku czekają (od P4b także
// odwiedziny za 8 kwiatków, od P4b-2 pomoc za 10: kózka-pomocnica i wózek Bartka; rzeczy, np. Kowadełko, zostają).
const ONGOING = Object.freeze(["znizka", "prosby", "odwiedziny"]);
const ONGOING_UNIQUE = Object.freeze(["kozka-pomocnica", "wozek"]);
// Czy nagroda przyjaźni działa stale (zniżka, prośby, odwiedziny, kózka-pomocnica, wózek).
const ongoing = (id, need) => {
  const reward = FRIENDS[id]?.rewards?.[need];
  return ONGOING.includes(reward?.kind) || ONGOING_UNIQUE.includes(reward?.unique);
};

/**
 * Nagrody już odebrane listem i działające (do księgi): „Masz: List z prezentem · Zniżka 10% — Kozi Sklepik”. Zniżka
 * i prośby po spadku przyjaźni są w `waitingText`.
 */
export function perksText(state, id) {
  const got = [2, 4, 6, 8, 10]
    .filter((need) => hasReward(state, id, need) && !(ongoing(id, need) && perkPaused(state, id, need)))
    .map((need) => rewardText(id, need));
  return got.length ? `Masz: ${got.join(" · ")}` : "";
}

/** Nagrody „na co dzień”, które czekają po spadku przyjaźni (P4c): „Zniżka 10% — Kozi Sklepik wróci przy 4 kwiatkach”. */
export function waitingText(state, id) {
  const waiting = [4, 6, 8, 10]
    .filter((need) => ongoing(id, need) && perkPaused(state, id, need))
    .map((need) => `${rewardText(id, need)} wróci przy ${need} ${plural(need, ["kwiatku", "kwiatkach", "kwiatkach"])}`);
  return waiting.join(" · ");
}

/**
 * Odwiedziny (P4b) do księgi: „Odwiedza Twoją farmę co tydzień — następne za 3 dni.” (dziś — „dziś jest u Ciebie
 * na farmie!”); Henio — mewa. Pusty, gdy odwiedziny jeszcze nie działają (bez listu za 8 albo po spadku).
 */
export function visitText(state, id) {
  if (FRIENDS[id]?.rewards?.[8]?.kind !== "odwiedziny" || !perkActive(state, id, 8)) return "";
  const left = daysToVisit(id, state.day);
  if (left === null) return "";
  const gull = FRIENDS[id].rewards[8].help === "mewa";
  const when =
    left === 0
      ? gull
        ? "dziś przyleciała!"
        : "dziś jest u Ciebie na farmie!"
      : `następne za ${left} ${plural(left, ["dzień", "dni", "dni"])}.`;
  return gull ? `Mewa od Henia co tydzień — ${when}` : `Odwiedza Twoją farmę co tydzień — ${when}`;
}

/**
 * „Tęskni za prezentem” (P4c) — po `DECAY.warn` dniach bez prezentu; gdy przyjaźń już maleje (od 8. dnia) — z dopiskiem
 * o płatku mniej każdego ranka. Pusty, gdy nie tęskni.
 */
export function missText(state, id) {
  if (!missesGift(state, id)) return "";
  const name = FRIENDS[id].short;
  return fading(state, id)
    ? `${name} tęskni za prezentem — bez prezentu co rano 1 płatek przyjaźni mniej.`
    : `${name} tęskni za prezentem.`;
}

/**
 * Wizyty wędrownego gościa (P5a) do księgi i rozmowy: „Na Placu wędrowców: dziś i jutro.”, „… dziś — jutro wyjeżdża.”
 * albo „Przyjedzie na Plac wędrowców za 5 dni (dzień 33–34).” Pusty dla mieszkańców.
 */
export function wandererText(state, id) {
  if (!FRIENDS[id]?.visitor) return "";
  const visit = nextVisitFor(state, id, state.day);
  if (!visit) return "";
  if (visit.from <= state.day) {
    if (visit.extra) return "Na Placu wędrowców: tylko dziś — specjalnie dla Ciebie.";
    return visit.to > state.day ? "Na Placu wędrowców: dziś i jutro." : "Na Placu wędrowców: dziś — jutro wyjeżdża.";
  }
  const left = visit.from - state.day;
  const days = visit.to > visit.from ? `dzień ${visit.from}–${visit.to}` : `dzień ${visit.from}, na jeden dzień`;
  return `Przyjedzie na Plac wędrowców ${left === 1 ? "jutro" : `za ${left} dni`} (${days}).`;
}

/** Kiedy Sówka pozna osobę, której sklep jest jeszcze zamknięty (gościa — kiedy przyjedzie, P5a). */
export function lockedText(id, state = null) {
  if (FRIENDS[id]?.visitor) return state ? `Wędrowny gość. ${wandererText(state, id)}` : "Wędrowny gość.";
  const shop = SHOPS[FRIENDS[id]?.shop];
  if (!shop) return "";
  if (shop.mine) return `Poznasz ją, gdy otworzy się ${shop.name} — razem z kopalnią.`;
  return `Poznasz ją, gdy otworzy się ${shop.name} (Ranga Miasteczka ${shop.rank}).`;
}

/** Rzeczy z plecaka, które można podarować (`giftable`), z liczbą sztuk. */
export const giftItems = (bag) =>
  Object.fromEntries(Object.entries(bag || {}).filter(([key, count]) => count > 0 && giftable(key)));

/** Tekst płatków za prezent: „+3 płatki przyjaźni” (w urodziny „— podwójnie, urodziny!”), nielubiany — bez płatka. */
export function giftGainText(result) {
  if (!result.petals) return "Tym razem bez płatka — następnym razem coś innego!";
  if (!result.added) return `Pełna przyjaźń — ${MAX_FLOWERS} z ${MAX_FLOWERS} kwiatków!`;
  const words = `+${result.added} ${plural(result.added, ["płatek", "płatki", "płatków"])} przyjaźni`;
  return result.birthday ? `${words} — podwójnie, bo urodziny!` : words;
}

/**
 * Arkusze przyjaźni. ctx: { sheets (`show`), state(), atlas (kózki z atlasu), items (ikony rzeczy — render/items.js),
 * toast(text), play(name, options), refresh(), onShop(shopId), onMarket(), onGift(id, result), clinic: { patient(id) }
 * (pacjent przychodni — ui/clinic.js) }.
 */
export function createFriendSheets(ctx) {
  const portrait = (id, size, className = "farma-portrait") => {
    const holder = el("span", `${className} is-${FRIENDS[id].species}`);
    const canvas = portraitCanvas(id, size * iconRatio(), { atlas: ctx.atlas });
    holder.append(iconElement(canvas, size, "farma-portrait-img"));
    return holder;
  };
  /** Ikonka rzeczy (płótno z pamięci render/items.js) z nazwą w `title` i opisem dla czytnika ekranu. */
  const itemPic = (key, size, className = "farma-pic") => {
    const holder = el("span", className);
    const canvas = ctx.items?.canvasFor?.(key, size * iconRatio());
    if (canvas) holder.append(iconElement(canvas, size));
    const name = itemInfo(key).name;
    holder.title = name;
    holder.setAttribute("role", "img");
    holder.setAttribute("aria-label", name);
    return holder;
  };
  /** Głowa arkusza: portret, miejsce, rząd kwiatków i „N z 10 kwiatków przyjaźni”. */
  const head = (state, id) => {
    const friend = FRIENDS[id];
    const box = el("div", "farma-talk-head");
    const info = el("div", "farma-talk-info");
    info.append(
      el("span", "farma-talk-place", friend.place),
      svgNode(flowerRow(petalsOf(state, id)), "farma-talk-flowers"),
      el("span", "farma-note", `${flowersOf(state, id)} z ${MAX_FLOWERS} kwiatków przyjaźni`),
    );
    box.append(portrait(id, PORTRAIT_PX.talk), info);
    return box;
  };

  const sound = (id) => {
    const species = FRIENDS[id].species;
    if (species === "koza" || species === "kozka") ctx.play("koza-meee", { volume: 0.35 });
    else if (species === "humbak") ctx.play("humbak-plusk", { volume: 0.4 });
    else ctx.play("hu-hu", { volume: 0.25, pitch: 1.25 });
  };

  /** Rozmowa z osobą `id` (+1 płatek przy pierwszej rozmowie dnia). → okno albo null (osoby nie ma dziś w mieście). */
  function talkTo(id) {
    const state = ctx.state();
    const friend = FRIENDS[id];
    if (!friend) return null;
    const result = talk(state, id);
    if (!result.ok) {
      ctx.toast(result.reason === "nie-ma" ? `${friend.short} nie ma dziś w Sowiogrodzie.` : "Nie ma takiej osoby.");
      return null;
    }
    sound(id);
    if (result.first) ctx.refresh();
    const content = el("div", "farma-talk");
    content.dataset.friend = id;
    const line = dialogueOf(state, id);
    const bubble = el("p", "farma-talk-bubble", line.text);
    bubble.dataset.kind = line.kind;
    if (line.kind === "birthday") bubble.prepend(svgNode(balloonIcon()));
    content.append(head(state, id), bubble);
    // Spadek przyjaźni (P4c): ostrzeżenie zawczasu, póki dziś nie było prezentu.
    const miss = giftedToday(state, id) ? "" : missText(state, id);
    if (miss) {
      const note = el("p", "farma-note farma-miss");
      note.append(svgNode(giftIcon()), el("span", "", miss));
      content.append(note);
    }
    if (result.first) {
      const gain = el("p", "farma-talk-gain");
      gain.append(
        svgNode(flowerIcon(1)),
        el(
          "span",
          "",
          result.newFlowers > 0
            ? `+1 płatek — nowy kwiatek! ${result.flowers} z ${MAX_FLOWERS}`
            : "+1 płatek przyjaźni za rozmowę",
        ),
      );
      content.append(gain);
      if (result.thresholds.length) content.append(el("p", "farma-note farma-threshold", thresholdNote(id, result)));
    }
    const gifted = giftedToday(state, id);
    const actions = [
      {
        label: gifted ? "Dziś już był prezent" : "Daj prezent",
        primary: !gifted,
        disabled: gifted,
        data: { giveGift: id },
        onClick: () => giftPicker(id),
      },
    ];
    // Pacjent Przychodni „Anty-Bul” (2026-12-23): na co choruje i co dalej; gotowe lekarstwo — przycisk na pierwszym
    // miejscu.
    const patient = ctx.clinic?.patient(id);
    if (patient) {
      content.append(patient.node);
      if (patient.action) actions.unshift(patient.action);
    }
    // Gość na farmie (P4b) jest dziś poza sklepem — bez przycisku „Sklep” (sklep w Sowiogrodzie działa dalej).
    const away = visitorIds(state).includes(id);
    if (away) content.append(el("p", "farma-note farma-talk-visit", `${friend.short} odwiedza dziś Twoją farmę.`));
    if (friend.visitor) content.append(el("p", "farma-note farma-talk-visit", wandererText(state, id)));
    // Wędrowny gość (P5a): kram na Placu wędrowców.
    if (friend.visitor)
      actions.push({
        label: "Kram",
        data: { kram: id },
        onClick: () => kram(id),
      });
    else if (friend.shop === "targ")
      actions.push({
        label: "Targ",
        onClick: (done) => {
          done();
          ctx.onMarket();
        },
      });
    else if (friend.shop && !away)
      actions.push({
        label: "Sklep",
        onClick: (done) => {
          done();
          ctx.onShop(friend.shop);
        },
      });
    actions.push({ label: "Przyjaciele", onClick: () => book() });
    actions.push({ label: "Zamknij", primary: gifted, onClick: (done) => done() });
    return ctx.sheets.show({ title: friend.name, content, className: "is-talk", actions });
  }

  /** Znaczek odkrytego gustu przy rzeczy (serduszko / uśmiech / chmurka) albo null (jeszcze nie dawała / zwykła). */
  function tasteBadge(state, id, key) {
    const known = state.friends?.[id]?.known || [];
    if (!known.includes(baseKey(key))) return null;
    const reaction = reactionOf(id, key);
    if (reaction === "neutral") return null;
    const taste = tasteOf(reaction);
    const badge = svgNode(taste.icon(), "farma-svg farma-gift-taste");
    badge.dataset.taste = reaction === "secret" ? "loved" : reaction;
    badge.title = `${FRIENDS[id].short} ${taste.word}`;
    return badge;
  }

  /** Arkusz „Prezent dla …”: rzeczy z plecaka, które można podarować (w grupach jak w plecaku), z odkrytymi gustami. */
  function giftPicker(id) {
    const state = ctx.state();
    const friend = FRIENDS[id];
    if (!friend) return null;
    if (giftedToday(state, id)) {
      ctx.toast(REASONS["juz-dzis"]);
      return null;
    }
    const content = el("div", "farma-gift");
    content.dataset.friend = id;
    if (isBirthday(id, state.day)) {
      const note = el("p", "farma-talk-gain farma-gift-birthday");
      note.append(svgNode(balloonIcon()), el("span", "", "Dziś urodziny! Prezent liczy się podwójnie."));
      content.append(note);
    }
    const groups = groupItems(giftItems(state.bag));
    if (!groups.length) {
      content.append(
        el(
          "p",
          "farma-empty farma-gift-empty",
          "Nie masz w plecaku nic, co nadaje się na prezent. Prezentem może być plon, kwiat, sadzonka, łup z wyprawy, trufla, miód albo piórko.",
        ),
      );
    } else {
      const legend = el("p", "farma-note farma-gift-legend");
      legend.append(
        el("span", "", "Znaczki przy rzeczach, które już dałaś:"),
        svgNode(heartIcon()),
        el("span", "", "uwielbia ·"),
        svgNode(smileIcon()),
        el("span", "", "lubi ·"),
        svgNode(cloudIcon()),
        el("span", "", "nie lubi"),
      );
      content.append(legend);
    }
    for (const { group, keys } of groups) {
      const section = el("section", "farma-group");
      section.dataset.group = group.id;
      section.append(el("h3", "", group.name));
      const list = el("ul", "farma-items");
      for (const key of keys) {
        const item = el("li", "farma-item farma-gift-item");
        item.dataset.gift = key;
        const text = el("div", "farma-item-text");
        const name = el("span", "farma-item-name", itemInfo(key).name);
        const badge = tasteBadge(state, id, key);
        if (badge) name.append(" ", badge);
        text.append(name, el("strong", "", `× ${state.bag[key]}`));
        const give = el("button", "sowie-ui-button is-primary", "Daj");
        give.type = "button";
        give.dataset.give = key;
        give.addEventListener("click", () => gift(id, key));
        const actions = el("div", "farma-item-actions");
        actions.append(give);
        item.append(itemPic(key, ITEM_PX.gift), text, actions);
        list.append(item);
      }
      section.append(list);
      content.append(section);
    }
    return ctx.sheets.show({
      title: `Prezent dla ${GENITIVE[id] || friend.short}`,
      content,
      className: "is-gift",
      actions: [
        { label: "Wróć", onClick: () => talkTo(id) },
        { label: "Zamknij", onClick: (done) => done() },
      ],
    });
  }

  /** Oddanie jednej sztuki `key` osobie `id` i arkusz reakcji. → okno reakcji albo null (nie udało się). */
  function gift(id, key) {
    const state = ctx.state();
    const friend = FRIENDS[id];
    const wasKnown = (state.friends?.[id]?.known || []).includes(baseKey(key));
    const name = itemInfo(baseKey(key)).name;
    const result = giveGift(state, id, key);
    if (!result.ok) {
      ctx.toast(REASONS[result.reason] || "Nie udało się dać prezentu.");
      return null;
    }
    const taste = tasteOf(result.reaction);
    sound(id);
    ctx.play(taste.sound, { volume: 0.45 });
    ctx.onGift?.(id, result);
    ctx.refresh();
    const content = el("div", "farma-talk farma-gift-reaction");
    content.dataset.friend = id;
    content.dataset.reaction = result.reaction === "secret" ? "loved" : result.reaction;
    const bubble = el("p", "farma-talk-bubble", result.line);
    bubble.dataset.kind = "gift";
    content.append(head(state, id), bubble);
    const gain = el("p", "farma-talk-gain");
    gain.append(svgNode(taste.icon()), el("span", "", giftGainText(result)));
    content.append(gain);
    if (result.newFlowers > 0) {
      const flower = el("p", "farma-talk-gain is-flower");
      flower.append(svgNode(flowerIcon(5)), el("span", "", `Nowy kwiatek! ${result.flowers} z ${MAX_FLOWERS}`));
      content.append(flower);
    }
    if (!wasKnown && result.reaction !== "neutral")
      content.append(
        el("p", "farma-note farma-gift-found", `Zapisane w księdze: ${friend.short} ${taste.word} — ${name}.`),
      );
    if (result.thresholds.length) content.append(el("p", "farma-note farma-threshold", thresholdNote(id, result)));
    return ctx.sheets.show({
      title: friend.name,
      content,
      className: "is-talk",
      actions: [
        { label: "Przyjaciele", onClick: () => book() },
        { label: "Zamknij", primary: true, onClick: (done) => done() },
      ],
    });
  }

  /** Wiersz gustów w księdze: ikonka, słowo i odkryte rzeczy (null — „?”, jeszcze nieodkryta). */
  function tasteRow(reaction, keys) {
    const taste = TASTE[reaction];
    const row = el("div", "farma-taste");
    row.dataset.taste = reaction;
    row.append(svgNode(taste.icon()), el("span", "farma-taste-label", `${taste.label}:`));
    const list = el("span", "farma-taste-items");
    const shown = keys.length ? keys : [null];
    for (const key of shown.slice(0, 8)) {
      if (key) list.append(itemPic(key, ITEM_PX.taste, "farma-taste-pic"));
      else {
        const ask = svgNode(askIcon(), "farma-svg farma-taste-ask");
        ask.setAttribute("role", "img");
        ask.setAttribute("aria-label", "jeszcze nie wiesz");
        list.append(ask);
      }
    }
    if (shown.length > 8) list.append(el("span", "farma-note", `+${shown.length - 8}`));
    row.append(list);
    return row;
  }

  /** Kafelek osoby w księdze. */
  function card(state, id) {
    const friend = FRIENDS[id];
    const item = el("li", "farma-friend");
    item.dataset.friend = id;
    const met = friendMet(state, id);
    if (!met) {
      item.classList.add("is-locked");
      const text = el("div", "farma-friend-text");
      text.append(el("strong", "", friend.name), el("span", "farma-note", lockedText(id, state)));
      item.append(portrait(id, PORTRAIT_PX.book), text);
      return item;
    }
    const text = el("div", "farma-friend-text");
    text.append(el("strong", "", friend.name), svgNode(flowerRow(petalsOf(state, id)), "farma-friend-flowers"));
    // Urodziny (mieszkańcy) albo wizyty na Placu wędrowców (goście, P5a — z ikonką wozu).
    const birthday = el("span", "farma-note", friend.visitor ? wandererText(state, id) : birthdayText(id, state.day));
    if (friend.visitor) birthday.prepend(svgNode(wagonIcon()));
    else if (isBirthday(id, state.day)) birthday.prepend(svgNode(balloonIcon()));
    text.append(birthday);
    // Dziś: rozmowa i prezent (✓ — rysowany znaczek) i u kózek — czy są dziś na ulicy.
    const today = el("span", "farma-note farma-friend-today");
    const done = [talkedToday(state, id) && "rozmowa", giftedToday(state, id) && "prezent"].filter(Boolean);
    const visiting = visitorIds(state).includes(id);
    if (friend.visitor && !friendHere(state, id)) today.textContent = "Dziś w podróży.";
    else if (friend.species === "kozka" && !friendHere(state, id)) today.textContent = "Dziś poza Sowiogrodem.";
    else if (done.length) {
      today.append(svgNode(checkIcon()), el("span", "", `Dziś: ${done.join(" i ")}`));
      if (!giftedToday(state, id)) today.append(svgNode(giftIcon()), el("span", "", "prezent czeka"));
    } else
      today.textContent = visiting
        ? "Dziś u Ciebie na farmie — porozmawiaj!"
        : friend.species === "kozka"
          ? "Dziś w Sowiogrodzie — porozmawiaj!"
          : `Dziś: ${friend.place} — porozmawiaj!`;
    text.append(today);
    // Odwiedziny na farmie (P4b): kiedy następne.
    const visit = visitText(state, id);
    if (visit) text.append(el("span", "farma-note farma-friend-visit", visit));
    // Spadek przyjaźni (P4c): „tęskni za prezentem” (paczuszka SVG).
    const miss = giftedToday(state, id) ? "" : missText(state, id);
    if (miss) {
      const note = el("span", "farma-note farma-friend-miss");
      note.append(svgNode(giftIcon()), el("span", "", miss));
      text.append(note);
    }
    // Odkryte gusta (P3): ulubione — miejsce na każdą („?” — nieodkryta), lubiane i nielubiane — odkryte albo „?”.
    const tastes = tastesOf(state, id);
    const box = el("div", "farma-friend-tastes");
    box.append(tasteRow("loved", tastes.loved), tasteRow("liked", tastes.liked), tasteRow("disliked", tastes.disliked));
    text.append(box);
    const perks = perksText(state, id);
    if (perks) text.append(el("span", "farma-note farma-friend-perks", perks));
    const waiting = waitingText(state, id);
    if (waiting) text.append(el("span", "farma-note farma-friend-waiting", waiting));
    const next = nextThreshold(state, id);
    text.append(
      el(
        "span",
        "farma-note",
        next === null
          ? flowersOf(state, id) >= MAX_FLOWERS
            ? "Pełna przyjaźń — 10 kwiatków!"
            : "Wszystkie nagrody już są — prezenty utrzymają przyjaźń."
          : `Przy ${next} ${plural(next, ["kwiatku", "kwiatkach", "kwiatkach"])}: ${rewardText(id, next)}`,
      ),
    );
    item.append(portrait(id, PORTRAIT_PX.book), text);
    return item;
  }

  /**
   * Kram wędrownego gościa (P5a — stuknięcie wozu na Placu wędrowców albo „Kram” w rozmowie; towar od P5b-1): portret
   * i kwiatki, do kiedy gość zostaje, dymek gościa (`STALLS[id].greeting`), „Masz: … Dziupaków” i lista
   * (sim/kram.js, `kramOffers`): rzeczy na sprzedaż („Kup”, „zostało N”), koncert Fryderyka („Posłuchaj”, raz na
   * wizytę) albo skup u Gabrysi („Sprzedaj”, „Wszystkie”), a pod nimi ozdoby gościa (P5b-2). Gdy gościa nie ma w mieście — „Kram jest zamknięty”.
   * Przyciski: „Porozmawiaj”, „Zamknij”.
   */
  function kram(id) {
    const state = ctx.state();
    const friend = FRIENDS[id];
    if (!friend?.visitor) return null;
    const stall = STALLS[id];
    const content = el("div", "farma-talk farma-kram");
    content.dataset.kram = id;
    content.append(head(state, id));
    const stay = el("p", "farma-note farma-kram-stay");
    stay.append(svgNode(wagonIcon()), el("span", "", wandererText(state, id)));
    const here = friendHere(state, id);
    content.append(
      el("p", "farma-talk-bubble", here ? stall.greeting : `Kram jest zamknięty — ${friend.short} jest w podróży.`),
      stay,
    );
    if (here) {
      content.append(el("p", "farma-note farma-kram-money", `Masz: ${dziupaki(state.money)}`));
      // Zniżka dla przyjaciół (P5c-1, list za 4 kwiatki).
      const percent = kramPerk(state, id);
      if (percent) {
        const perk = el(
          "p",
          "farma-note farma-kram-perk",
          stall.kind === "skup"
            ? `Dla przyjaciół: skupuje o ${percent}% drożej, a ozdoby sprzedaje ${percent}% taniej.`
            : `Dla przyjaciół: wszystko ${percent}% taniej.`,
        );
        perk.prepend(svgNode(flowerIcon()));
        content.append(perk);
      }
      content.append(kramList(state, id));
      // Etap 4 (KU3): rzadki przepis gościa (gdy w domu jest Kuchnia) — ui/kitchen.js.
      const recipes = ctx.recipeShop?.("kram", { reopen: () => kram(id) });
      if (recipes) content.append(recipes);
    }
    return ctx.sheets.show({
      title: friend.kram.name,
      content,
      className: "is-talk",
      actions: [
        { label: "Porozmawiaj", primary: true, data: { talk: id }, onClick: () => talkTo(id) },
        { label: "Zamknij", onClick: (done) => done() },
      ],
    });
  }

  /** Cena na kramie: „63 Dziupaki (zamiast 70)” przy zniżce dla przyjaciół (P5c-1), inaczej „70 Dziupaków”. */
  const kramPrice = (offer) =>
    offer.full ? `${dziupaki(offer.price)} (zamiast ${offer.full})` : dziupaki(offer.price);

  /** Po zakupie, sprzedaży albo koncercie: komunikat, dźwięk i odświeżone okno kramu. */
  function kramDone(id, result, okText, sound = "zakup") {
    if (result.ok) {
      ctx.toast(okText);
      ctx.play(sound);
    } else ctx.toast(reasonText(result.reason));
    ctx.refresh();
    kram(id);
  }

  /**
   * Lista towaru kramu (P5b-1), a pod nią — ozdoby gościa (P5b-2; nagłówek „Ozdoby”, „Kup” → ozdoba od razu stoi na
   * swoim miejscu; kupiona — „Masz”).
   */
  function kramList(state, id) {
    const list = el("ul", "farma-items farma-kram-list");
    const offers = kramOffers(state);
    if (!offers.some((offer) => offer.kind !== "decor"))
      list.append(
        el(
          "li",
          "farma-empty",
          id === "gabrysia" ? "Nie masz w plecaku kryształów ani zamkowych skarbów." : "Na razie nic tu nie ma.",
        ),
      );
    let decorHeading = false;
    for (const offer of offers) {
      const item = el("li", "farma-item");
      item.dataset.kramOffer = offer.key;
      if (offer.kind === "decor") {
        if (!decorHeading) {
          decorHeading = true;
          const heading = el("li", "farma-shop-group", "Ozdoby — od razu stoją na swoim miejscu");
          heading.dataset.kramDecor = id;
          list.append(heading);
        }
        const where = DECOR_PLACES[offer.place] || "";
        item.dataset.decorSource = "wedrowiec";
        item.append(
          svgNode(frameIcon({ big: true }), "farma-pic farma-svg"),
          el("span", "farma-item-name", offer.name),
          el(
            "span",
            "farma-price",
            offer.owned ? `Masz · ${where.toLowerCase()}` : `${kramPrice(offer)} · ${where.toLowerCase()}`,
          ),
          button(
            offer.owned ? "Masz" : "Kup",
            () =>
              kramDone(
                id,
                kramBuyDecor(ctx.state(), offer.key),
                `${offer.name} — ${where.toLowerCase()}! Zmienisz to w Przytulnym Gniazdku.`,
              ),
            { disabled: offer.owned || state.money < offer.price, data: { kramDecor: offer.key } },
          ),
        );
        list.append(finishRow(item));
        continue;
      }
      if (offer.kind === "concert") {
        const tiles = concertTiles(state).length;
        item.append(
          svgNode(noteIcon({ big: true }), "farma-pic farma-svg"),
          el("span", "farma-item-name", offer.name),
          el(
            "span",
            "farma-price",
            offer.done
              ? "Już było — rośliny dziękują za muzykę!"
              : `${kramPrice(offer)} · raz na wizytę · ${
                  tiles
                    ? `zagra ${tiles} ${plural(tiles, ["rosnącej roślinie", "rosnącym roślinom", "rosnącym roślinom"])} na polu i w ogrodzie`
                    : "na polu i w ogrodzie nic dziś nie rośnie"
                }`,
          ),
          button(
            "Posłuchaj",
            () =>
              kramDone(
                id,
                concert(ctx.state()),
                "Cyk-cyk! Rośliny rosną z muzyką — najbliższej podlanej nocy urosną szybciej.",
                "lisc-zloty",
              ),
            { disabled: offer.done || !tiles || state.money < offer.price, data: { concert: id } },
          ),
        );
      } else if (offer.kind === "sell") {
        item.append(
          itemPic(offer.key, ITEM_PX.gift),
          el("span", "farma-item-name", offer.name),
          el(
            "span",
            "farma-price",
            `${dziupaki(offer.price)} za sztukę${offer.full ? " (więcej dla przyjaciół)" : ""} · masz: ${offer.have}`,
          ),
          button(
            "Sprzedaj",
            () => {
              const result = kramSell(ctx.state(), offer.key, 1);
              kramDone(id, result, `Sprzedane: ${offer.name} — +${dziupaki(result.money || 0)}.`, "zakup");
            },
            { data: { kramSell: offer.key } },
          ),
          button(
            "Wszystkie",
            () => {
              const result = kramSell(ctx.state(), offer.key, offer.have);
              kramDone(
                id,
                result,
                `Sprzedane: ${result.count || 0} × ${offer.name} — +${dziupaki(result.money || 0)}.`,
                "zakup",
              );
            },
            { disabled: offer.have < 2, data: { kramSellAll: offer.key } },
          ),
        );
      } else {
        const room = canAdd(state, offer.key, 1);
        item.append(
          itemPic(offer.key, ITEM_PX.gift),
          el("span", "farma-item-name", offer.name),
          el(
            "span",
            "farma-price",
            offer.left
              ? `${kramPrice(offer)} · zostało: ${offer.left}${state.bag[offer.key] ? ` · w plecaku: ${state.bag[offer.key]}` : ""}`
              : "Wyprzedane — wróci przy następnej wizycie",
          ),
          button(
            room || !offer.left ? "Kup" : "Brak miejsca",
            () => kramDone(id, kramBuy(ctx.state(), offer.key, 1), `Kupione: ${offer.name} — w plecaku.`),
            { disabled: !offer.left || !room || state.money < offer.price, data: { kramBuy: offer.key } },
          ),
        );
      }
      list.append(finishRow(item));
    }
    return list;
  }

  /** Księga „Przyjaciele”: mieszkańcy w kolejności katalogu, potem wędrowni goście (P5a). */
  function book() {
    const state = ctx.state();
    const content = el("div", "farma-friends");
    content.append(
      el(
        "p",
        "farma-note",
        "Rozmawiaj z mieszkańcami Sowiogrodu codziennie — każda rozmowa to płatek, a 5 płatków to kwiatek przyjaźni. Płatki dają też zamówienia z tablicy i festyny. Pamiętaj o prezentach: po tygodniu bez prezentu przyjaźń co rano maleje o płatek.",
      ),
    );
    const list = el("ul", "farma-friend-list");
    for (const id of FRIEND_IDS) list.append(card(state, id));
    content.append(list);
    // Wędrowni goście (P5a): osobna część księgi.
    const guests = el("section", "farma-friend-guests");
    guests.append(
      el("h3", "", "Wędrowni goście"),
      el(
        "p",
        "farma-note",
        "Co kilka dni na Plac wędrowców (między Kuźnią a portem) przyjeżdża gość i zostaje 2 dni. Rozmawiaj z nim i dawaj prezenty, póki jest w mieście — przyjaźń z gośćmi nie maleje.",
      ),
    );
    const guestList = el("ul", "farma-friend-list");
    for (const id of VISITOR_IDS) guestList.append(card(state, id));
    guests.append(guestList);
    content.append(guests);
    return ctx.sheets.show({
      title: "Przyjaciele",
      content,
      className: "is-friends",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
  }

  return { talkTo, giftPicker, gift, book, kram };
}
