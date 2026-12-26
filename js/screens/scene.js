// A conversation that unfolds one line at a time.

import { changesWithPeople } from "../languages.js";
import { lineParts, peopleChoice, soundNote, topBar } from "../parts.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { button, el, glideBy, heading, link, present, sentence } from "../ui.js";

export function scene(app, { language, scene: one }) {
  const { store } = app;
  const key = `${language.id}/${one.id}`;
  const all = one.lines.length;
  let { open, picks } = store.placeIn(key, all);
  const keep = () => store.remember("places", { [key]: { open, picks } });

  // -------------------------------------------------------------- the lines

  const items = [];
  const fill = (i) => items[i].replaceChildren(...present(lineParts(app, language, one.lines[i], {
    name: `answer-${i}`,
    picked: picks[i],
    onPick: (choice) => {
      picks = { ...picks, [i]: choice };
      keep();
    },
  })));
  const list = el("ol", { className: "lines", "aria-label": T.scene.lines });
  function add(isNew) {
    const i = items.length;
    items.push(el("li", { className: `line ${one.lines[i].who === "them" ? "them" : "you"}${isNew ? " new" : ""}`, tabindex: "-1" }));
    fill(i);
    list.append(items[i]);
  }

  // -------------------------------------------------------------- the end

  const end = el("section", { className: "finish" },
    el("h2", {}, T.scene.done),
    el("p", {}, T.scene.canNow(one.goal)),
    el("div", { className: "finish-buttons" },
      link(T.language.learnLetters, to.letters(language), { kind: "main" }),
      button(T.scene.again, startAgain)));

  function startAgain() {
    open = 1;
    picks = {};
    keep();
    items.splice(0);
    list.replaceChildren();
    add(false);
    show();
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }

  // -------------------------------------------------------------- the bar at the bottom

  const where = el("p", { className: "where" });
  const told = el("p", { className: "only-read", role: "status" });
  const next = button(T.scene.next, () => {
    open += 1;
    keep();
    add(true);
    show();
    bringIntoSight(items.at(-1));
    const line = one.lines[open - 1];
    told.textContent = `${T.scene.where(open, all)}. ${line.who === "them" ? T.scene.hear : T.scene.say}: ${line.means ?? T.scene.answers}`;
    if (open === all) items.at(-1).focus({ preventScroll: true }); // the button is gone now
  }, { kind: "main" });
  const showAll = button(T.scene.all, () => {
    const from = items.length;
    open = all;
    keep();
    while (items.length < all) add(false);
    show();
    items[from]?.focus({ preventScroll: true });
  }, { kind: "quiet" });
  const stuck = button(T.stuck.title, (event) => app.openStuck(language, event.currentTarget), { kind: "quiet", "aria-haspopup": "dialog" });
  const bar = el("div", { className: "bar" }, next, el("div", { className: "bar-more" }, showAll, stuck));

  function show() {
    const finished = open === all;
    where.textContent = T.scene.where(open, all);
    next.hidden = finished;
    showAll.hidden = finished;
    end.hidden = !finished;
    if (finished && !store.state.finished[key]) store.remember("finished", { [key]: true });
  }

  // Scrolls just far enough that the whole line stands above the bar. A line that is taller than the
  // screen starts at the top.
  function bringIntoSight(item) {
    const { top, bottom } = item.getBoundingClientRect();
    const floor = getComputedStyle(bar).position === "sticky" ? window.innerHeight - bar.offsetHeight : window.innerHeight;
    const far = Math.min(bottom + 16 - floor, top - 16);
    if (far > 0) glideBy(far);
  }

  // -------------------------------------------------------------- the page

  const people = changesWithPeople(language) && peopleChoice(app);
  const note = el("div");
  const howTo = el("details", { className: "how-to", open: !store.state.seenHowTo[language.id] },
    el("summary", {}, T.scene.howToRead), el("ul", {}, language.howToRead.map((line) => el("li", {}, sentence(language, line)))));
  store.remember("seenHowTo", { [language.id]: true });
  const title = heading(one.title);

  // Something changed what the lines say or which buttons they have. The line in sight stays where it is.
  function refresh() {
    const inSight = items.find((item) => item.getBoundingClientRect().bottom > 0);
    const before = inSight?.getBoundingClientRect().top;
    people?.sync?.();
    note.replaceChildren(...present([soundNote(app, language)]));
    items.forEach((_, i) => fill(i));
    if (inSight && before < 0) window.scrollBy(0, inSight.getBoundingClientRect().top - before);
  }
  note.replaceChildren(...present([soundNote(app, language)]));
  for (let i = 0; i < open; i++) add(false);
  show();

  return {
    title: one.title,
    refresh,
    // Coming back to a conversation that is half way: right to the last line.
    arrive() {
      if (open > 1 && open < all) items.at(-1).scrollIntoView({ block: "center" });
    },
    node: el("div", { className: "screen scene-screen" },
      topBar(app, language, where),
      el("div", { className: "scene-title" }, title, el("p", {}, one.goal)),
      people?.node, howTo, note, list, end, told, bar),
  };
}
