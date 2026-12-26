// The letters of a language, one card each.

import { letterCard, soundNote, topBar } from "../parts.js";
import { T } from "../texts.js";
import { el, heading, present, sentence, writing } from "../ui.js";

export function letters(app, { language, letter }) {
  const note = el("div");
  const cards = language.letters.map((one) => ({
    one,
    body: el("div", { className: "letter-body" }),
    name: el("h2", { tabindex: "-1" }, writing(language, one.letter, { className: "big-letter" }),
      el("span", { className: "names" }, el("span", {}, one.name), el("small", {}, one.short))),
  }));
  function refresh() {
    note.replaceChildren(...present([soundNote(app, language)]));
    for (const { one, body } of cards) body.replaceChildren(...present([letterCard(app, language, one)]));
  }
  refresh();
  return {
    title: language.lettersTitle,
    refresh,
    // Somebody tapped one letter on the page before.
    arrive() {
      const wanted = cards.find(({ one }) => one === letter);
      if (!wanted) return false;
      wanted.name.closest("article").scrollIntoView({ block: "start" });
      wanted.name.focus({ preventScroll: true });
      return true;
    },
    node: el("div", { className: "screen" },
      topBar(app, language),
      heading(language.lettersTitle),
      el("p", { className: "intro" }, sentence(language, language.lettersWhy)),
      note,
      el("div", { className: "letter-list" }, cards.map(({ name, body }) => el("article", { className: "panel letter" }, name, body)))),
  };
}
