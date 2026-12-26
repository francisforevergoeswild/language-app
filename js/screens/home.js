// Pick a language: two shops, and a tap on one goes in.

import { FRONTS } from "../fronts.js";
import { to } from "../route.js";
import { APP_NAME, T } from "../texts.js";
import { calm, drawing, el, heading } from "../ui.js";

const OPENING = 420; // the doors, in milliseconds

export function home(app) {
  const front = (language) => {
    const node = el("a", { className: "front", href: to.language(language), "data-place": language.id, onclick: (event) => {
      // A new tab, a new window or somebody who wants no motion: just go.
      if (calm() || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (node.classList.contains("opening")) return;
      node.classList.add("opening");
      setTimeout(() => app.go(to.language(language)), OPENING);
    } },
    FRONTS[language.id] && drawing(FRONTS[language.id]()),
    el("span", { className: "front-words" },
      el("span", { className: "front-name" }, T.home.front(language.name)),
      el("span", {}, language.detail)));
    return node;
  };
  return {
    title: APP_NAME,
    node: el("div", { className: "street" },
      el("header", { className: "street-top" }, el("p", { className: "app-name" }, APP_NAME), heading(T.home.title), el("p", {}, T.home.hint)),
      el("nav", { className: "fronts", "aria-label": T.home.hint }, app.languages.map(front))),
  };
}
