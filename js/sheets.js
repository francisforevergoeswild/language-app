// Things that open over a page: the card of a sound, and the lines for when you are stuck.
// They are the browser's own dialogs, so Escape, the back gesture and screen readers work.

import { changesWithPeople } from "./languages.js";
import { letterCard, lineParts, peopleChoice, soundNote } from "./parts.js";
import { T } from "./texts.js";
import { el, endGlide, icon, present, writing } from "./ui.js";

const open = new Set();
let count = 0;

function sheet({ title, kind, opener, fill }) {
  const id = `sheet-${++count}`;
  const body = el("div", { className: "sheet-body" });
  const node = el("dialog", { className: `sheet ${kind}`, "aria-labelledby": id, onclick: (event) => event.target === node && node.close() },
    el("div", { className: "sheet-frame" },
      el("div", { className: "sheet-top" },
        el("h2", { id, tabindex: "-1", autofocus: true }, title),
        el("button", { type: "button", className: "close", onclick: () => node.close() }, icon("close"), el("span", {}, T.close))),
      body));
  // The same place as before, on every phone: the tapped letters get the focus back, and the page does not move.
  endGlide();
  opener?.focus({ preventScroll: true });
  const one = { node, refresh: fill(body), height: window.scrollY, leaving: false };
  node.addEventListener("close", () => {
    open.delete(one);
    node.remove();
    if (!one.leaving && Math.abs(window.scrollY - one.height) > 1) window.scrollTo(0, one.height);
  });
  open.add(one);
  document.body.append(node);
  node.showModal();
}

export function refreshSheets() {
  for (const one of open) {
    one.refresh();
    one.height = window.scrollY; // the page below may have grown or shrunk above the line in sight
  }
}

// Somebody goes to another page. Nothing may stay open over it.
export function closeSheets() {
  for (const one of [...open].reverse()) {
    one.leaving = true;
    one.node.close();
  }
}

export function openCard(app, language, card, opener) {
  sheet({
    kind: "sound-card",
    opener,
    title: [writing(language, card.letter, { className: "big-letter" }), el("span", { className: "names" }, el("span", {}, card.name), el("small", {}, card.short))],
    fill(body) {
      const draw = () => body.replaceChildren(...present([letterCard(app, language, card)]));
      draw();
      return draw;
    },
  });
}

export function openStuck(app, language, opener) {
  sheet({
    kind: "stuck",
    opener,
    title: T.stuck.title,
    fill(body) {
      const people = changesWithPeople(language) && peopleChoice(app);
      const note = el("div");
      const list = el("ul", { className: "lines" });
      const draw = () => {
        people?.sync?.();
        note.replaceChildren(...present([soundNote(app, language)]));
        list.replaceChildren(...language.stuck.map((line) => el("li", { className: "line you" }, lineParts(app, language, line, {}))));
      };
      draw();
      body.append(...present([el("p", { className: "hint" }, T.stuck.hint), people?.node, note, list]));
      return draw;
    },
  });
}
