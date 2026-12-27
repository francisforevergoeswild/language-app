// The numbers: the figure, how it is written there, and how to say it.

import { soundNote, topBar, wordParts } from "../parts.js";
import { T } from "../texts.js";
import { el, heading, present, sentence, writing } from "../ui.js";

export function numbers(app, { language }) {
  const { title, why, list, tips = [] } = language.numbers;
  const note = el("div");
  const rows = el("ul", { className: "panel numbers" });
  function refresh() {
    note.replaceChildren(...present([soundNote(app, language)]));
    rows.replaceChildren(...list.map((number) => el("li", {},
      el("b", { className: "figure" }, number.n),
      number.sign && writing(language, number.sign, { className: "number-sign" }),
      wordParts(app, language, number, { about: number.n, seen: number.sign }))));
  }
  refresh();
  return {
    title,
    refresh,
    node: el("div", { className: "screen" },
      topBar(app, language),
      heading(title),
      why && el("p", { className: "intro" }, sentence(language, why)),
      note, rows,
      tips.length > 0 && el("section", { className: "panel tips" }, el("h2", {}, T.numbers.tips), el("ul", {}, tips.map((tip) => el("li", {}, sentence(language, tip)))))),
  };
}
