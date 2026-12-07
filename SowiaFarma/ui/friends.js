// Sowia Farma — arkusze przyjaźni (etap 3, P2; Analiza 9, rozdz. 10.5): „Rozmowa” (stuknięcie mieszkańca na ulicy
// Sowiogrodu albo Henia w wodzie) i księga „Przyjaciele” (z mapy i z rozmowy). Rozmowa: portret (ten sam rysunek co
// na ulicy), imię i miejsce, rząd 10 kwiatków z płatkami, dymek dnia (sim/friends.js, `dialogueOf`), przy pierwszej
// rozmowie danego dnia „+1 płatek”. Przyciski: „Sklep” (sklepikarze; Henio — „Targ”), „Przyjaciele”, „Zamknij”.
// Księga: kafelek każdej osoby — portret, kwiatki, urodziny, dzisiejsza rozmowa, następna nagroda, a u kózek — czy są
// dziś w mieście; osoby, których Sówka jeszcze nie zna (zamknięty sklep), mają zarys i „Poznasz ją, gdy…”. Ikonki —
// rysowane SVG (ui/friend-icons.js), bez emoji. Okna jak reszta Farmy (`sheets.show`).
import { plural } from "../config.js";
import { FRIENDS, FRIEND_IDS, MAX_FLOWERS, REWARD_TEXT, UNIQUE_REWARDS } from "../data/friends.js";
import { SHOPS } from "../data/npcs.js";
import { portraitCanvas } from "../render/portraits.js";
import {
  daysToBirthday,
  dialogueOf,
  flowersOf,
  friendHere,
  friendMet,
  isBirthday,
  nextThreshold,
  petalsOf,
  talk,
  talkedToday,
} from "../sim/friends.js";
import { balloonIcon, checkIcon, flowerIcon, flowerRow } from "./friend-icons.js";
import { iconElement, iconRatio } from "./icons.js";
import { el } from "./sheets.js";

export const SEASON_GENITIVE = Object.freeze({ wiosna: "wiosny", lato: "lata", jesien: "jesieni", zima: "zimy" });
const PORTRAIT_PX = Object.freeze({ talk: 72, book: 52 });

/** Węzeł HTML z tekstu SVG (ikonki z ui/friend-icons.js). */
function svgNode(markup, className = "farma-svg") {
  const node = el("span", className);
  node.innerHTML = markup;
  return node;
}

/** Urodziny do księgi: „Urodziny: 7. dzień lata · za 12 dni” albo „· dziś!”. */
export function birthdayText(id, day) {
  const birthday = FRIENDS[id]?.birthday;
  if (!birthday) return "";
  const left = daysToBirthday(id, day);
  const when = left === 0 ? "dziś!" : `za ${left} ${plural(left, ["dzień", "dni", "dni"])}`;
  return `Urodziny: ${birthday.day}. dzień ${SEASON_GENITIVE[birthday.season]} · ${when}`;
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

/** Kiedy Sówka pozna osobę, której sklep jest jeszcze zamknięty. */
export function lockedText(id) {
  const shop = SHOPS[FRIENDS[id]?.shop];
  if (!shop) return "";
  if (shop.mine) return `Poznasz ją, gdy otworzy się ${shop.name} — razem z kopalnią.`;
  return `Poznasz ją, gdy otworzy się ${shop.name} (Ranga Miasteczka ${shop.rank}).`;
}

/**
 * Arkusze przyjaźni. ctx: { sheets (`show`), state(), atlas (kózki z atlasu), toast(text), play(name, options),
 * refresh(), onShop(shopId), onMarket() }.
 */
export function createFriendSheets(ctx) {
  const portrait = (id, size, className = "farma-portrait") => {
    const holder = el("span", `${className} is-${FRIENDS[id].species}`);
    const canvas = portraitCanvas(id, size * iconRatio(), { atlas: ctx.atlas });
    holder.append(iconElement(canvas, size, "farma-portrait-img"));
    return holder;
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
    const head = el("div", "farma-talk-head");
    const info = el("div", "farma-talk-info");
    info.append(
      el("span", "farma-talk-place", friend.place),
      svgNode(flowerRow(petalsOf(state, id)), "farma-talk-flowers"),
      el("span", "farma-note", `${flowersOf(state, id)} z ${MAX_FLOWERS} kwiatków przyjaźni`),
    );
    head.append(portrait(id, PORTRAIT_PX.talk), info);
    const line = dialogueOf(state, id);
    const bubble = el("p", "farma-talk-bubble", line.text);
    bubble.dataset.kind = line.kind;
    if (line.kind === "birthday") bubble.prepend(svgNode(balloonIcon()));
    content.append(head, bubble);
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
      if (result.thresholds.length)
        content.append(
          el("p", "farma-note", `${friend.short} ma dla Ciebie nagrodę za przyjaźń — listy od przyjaciół już wkrótce!`),
        );
    }
    const actions = [];
    if (friend.shop === "targ")
      actions.push({
        label: "Targ",
        onClick: (done) => {
          done();
          ctx.onMarket();
        },
      });
    else if (friend.shop)
      actions.push({
        label: "Sklep",
        onClick: (done) => {
          done();
          ctx.onShop(friend.shop);
        },
      });
    actions.push({ label: "Przyjaciele", onClick: () => book() });
    actions.push({ label: "Zamknij", primary: true, onClick: (done) => done() });
    return ctx.sheets.show({ title: friend.name, content, className: "is-talk", actions });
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
      text.append(el("strong", "", friend.name), el("span", "farma-note", lockedText(id)));
      item.append(portrait(id, PORTRAIT_PX.book), text);
      return item;
    }
    const text = el("div", "farma-friend-text");
    text.append(el("strong", "", friend.name), svgNode(flowerRow(petalsOf(state, id)), "farma-friend-flowers"));
    const birthday = el("span", "farma-note", birthdayText(id, state.day));
    if (isBirthday(id, state.day)) birthday.prepend(svgNode(balloonIcon()));
    text.append(birthday);
    // Dziś: rozmowa (✓ — rysowany znaczek) i u kózek — czy są dziś na ulicy.
    const today = el("span", "farma-note farma-friend-today");
    if (friend.species === "kozka" && !friendHere(state, id)) today.textContent = "Dziś poza Sowiogrodem.";
    else if (talkedToday(state, id)) today.append(svgNode(checkIcon()), el("span", "", "Dziś: rozmowa"));
    else
      today.textContent =
        friend.species === "kozka" ? "Dziś w Sowiogrodzie — porozmawiaj!" : `Dziś: ${friend.place} — porozmawiaj!`;
    text.append(today);
    const next = nextThreshold(state, id);
    text.append(
      el(
        "span",
        "farma-note",
        next === null
          ? "Pełna przyjaźń — 10 kwiatków!"
          : `Przy ${next} ${plural(next, ["kwiatku", "kwiatkach", "kwiatkach"])}: ${rewardText(id, next)}`,
      ),
    );
    item.append(portrait(id, PORTRAIT_PX.book), text);
    return item;
  }

  /** Księga „Przyjaciele”: wszyscy przyjaciele w kolejności katalogu. */
  function book() {
    const state = ctx.state();
    const content = el("div", "farma-friends");
    content.append(
      el(
        "p",
        "farma-note",
        "Rozmawiaj z mieszkańcami Sowiogrodu codziennie — każda rozmowa to płatek, a 5 płatków to kwiatek przyjaźni. Płatki dają też zamówienia z tablicy i festyny.",
      ),
    );
    const list = el("ul", "farma-friend-list");
    for (const id of FRIEND_IDS) list.append(card(state, id));
    content.append(list);
    return ctx.sheets.show({
      title: "Przyjaciele",
      content,
      className: "is-friends",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
  }

  return { talkTo, book };
}
