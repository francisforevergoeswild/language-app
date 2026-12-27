// All letters of a language, group by group.

import { groupsOf } from "../languages.js";
import { hasStrange, letterTiles, topBar } from "../parts.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { el, heading, icon, link, sentence } from "../ui.js";

export function letters(app, { language }) {
  const section = (group) => el("section", { className: "panel letter-group" },
    el("h2", {}, el("a", { href: to.letters(language, group) }, el("span", {}, group.title), icon("open"))),
    group.why && el("p", {}, sentence(language, group.why)),
    letterTiles(language, group.letters));
  return {
    title: language.lettersTitle,
    node: el("div", { className: "screen" },
      topBar(app, language),
      heading(language.lettersTitle),
      el("p", { className: "intro" }, sentence(language, language.lettersWhy)),
      hasStrange(language, language.letters) && el("p", { className: "legend" }, T.letters.legend),
      link(T.round.title, to.round(language), { kind: "main" }),
      el("div", { className: "letter-list" }, groupsOf(language).map(section))),
  };
}
