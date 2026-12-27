// A group of letters: how to make its sound once at the top, then one card for each letter.

import { groupsOf } from "../languages.js";
import { letterCard, letterName, lookParts, makingParts, soundNote, topBar, wordParts } from "../parts.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { el, heading, link, present, sentence, writing } from "../ui.js";

export function group(app, { language, group: one, letter }) {
  // A letter with little to say gets a small card: its twin stands next to it, and the word under it.
  const isSmall = (card) => !card.how && !card.mistake && !card.also && !lookParts(language, card);
  const smallBody = ({ word }) => word && wordParts(app, language, word);

  const note = el("div");
  const cards = one.letters.map((card) => {
    const small = isSmall(card);
    const [big, names] = letterName(language, card);
    return {
      card,
      small,
      body: el("div", { className: small ? "small-body" : "letter-body" }),
      name: el("h2", { tabindex: "-1" }, big, small && card.twin && writing(language, card.twin, { className: "big-letter second" }), names),
    };
  });
  function refresh() {
    note.replaceChildren(...present([soundNote(app, language)]));
    for (const { card, small, body } of cards) body.replaceChildren(...present([small ? smallBody(card) : letterCard(app, language, card)]));
  }
  refresh();

  const groups = groupsOf(language);
  const next = groups[groups.findIndex((other) => other.id === one.id) + 1];
  return {
    title: one.title,
    refresh,
    // Somebody tapped one letter on the page before.
    arrive() {
      const wanted = letter && cards.find(({ card }) => card.id === letter.id);
      if (!wanted) return false;
      wanted.name.closest("article").scrollIntoView({ block: "start" });
      wanted.name.focus({ preventScroll: true });
      return true;
    },
    node: el("div", { className: "screen" },
      topBar(app, language),
      heading(one.title),
      one.why && el("p", { className: "intro" }, sentence(language, one.why)),
      cards.some(({ small, card }) => small && card.twin) && el("p", { className: "intro" }, T.letters.twinSmall),
      note,
      (one.how || one.mistake) && el("section", { className: "panel letter-body making" }, makingParts(language, one, "h2")),
      el("div", { className: "letter-list" }, cards.map(({ name, body, small }) => el("article", { className: `panel letter${small ? " small" : ""}` }, name, body))),
      el("div", { className: "onward" },
        next ? link(T.letters.next(next.title), to.letters(language, next), { kind: "main" }) : link(T.round.title, to.round(language), { kind: "main" }),
        groups.length > 0 && link(T.letters.all, to.letters(language), { kind: "quiet" }))),
  };
}
