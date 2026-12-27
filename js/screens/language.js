// The page of a language. The one thing to do next comes first and is large. Everything else is there too,
// small and in the same place every time, and nothing is locked.

import { SIGNS } from "../fronts.js";
import { groupsOf, scenesOf } from "../languages.js";
import { letterTiles, picture } from "../parts.js";
import { keyOf, nextStep, sceneAfter, standOf } from "../progress.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { backButton, drawing, el, heading, icon, link, sentence, writing } from "../ui.js";

const PREVIEW = 5; // so many letters or signs show what is behind a tile or a row, at most
// The first letters of a group, as many as fit on one line. Some are written with two signs.
const firstOf = (group) => group.letters.slice(0, PREVIEW / Math.max(1, group.letters[0].letter.length - 0.4)).map((letter) => letter.letter).join(" ");

export function language(app, { language: one }) {
  const { store } = app;
  const next = nextStep(store, one);
  const others = scenesOf(one).filter((scene) => scene !== next?.scene);

  // -------------------------------------------------------------- the conversations

  const again = (scene, kind = "") => link(T.language.again, to.scene(one, scene), { kind, onclick: () => store.remember("places", { [keyOf(one, scene)]: {} }) });
  const say = (scene, kind = "") => link(T.practice.sayIt, to.practice(one, scene), { kind });

  function nextPanel({ scene, say: toSay }) {
    const { open, all, halfWay } = standOf(store, one, scene);
    return el("section", { className: "panel scene-panel" }, picture(one, scene),
      el("h2", {}, scene.title), el("p", {}, scene.goal),
      toSay ? el("div", { className: "two" }, again(scene), say(scene, "main"))
        : link(halfWay ? T.language.goOn(open, all) : T.language.start, to.scene(one, scene), { kind: "main" }));
  }

  function sceneRow(scene) {
    const { open, all, halfWay, read, said } = standOf(store, one, scene);
    const now = halfWay ? T.scene.where(open, all) : said ? T.language.said : read ? T.language.done : T.language.fresh;
    return el("li", { className: "scene-row" },
      el("a", { className: "scene-go", href: to.scene(one, scene) }, picture(one, scene),
        el("span", {}, el("b", {}, scene.title), el("span", {}, now)), icon("open")),
      read && el("div", { className: "two" }, again(scene), say(scene)));
  }

  // -------------------------------------------------------------- the letters

  const groups = groupsOf(one);
  const groupTile = (group) => el("li", {}, el("a", { className: "group-tile", href: to.letters(one, group) },
    writing(one, firstOf(group)), el("span", {}, group.title)));
  const letters = el("section", { className: "panel letters-panel" },
    el("h2", {}, one.lettersTitle),
    groups.length ? el("ul", { className: "group-tiles" }, groups.map(groupTile)) : letterTiles(one, one.letters),
    link(T.language.learnLetters, to.letters(one)));

  // -------------------------------------------------------------- the rest

  const row = (title, more, address, kind = "") => el("a", { className: `row ${kind}`.trim(), href: address }, el("span", {}, el("b", {}, title), el("span", {}, more)), icon("open"));
  // Which conversation to say: the one that was read and not said yet, or else the next one.
  const first = scenesOf(one)[0];
  const unsaid = (scene) => standOf(store, one, scene).read && !standOf(store, one, scene).said;
  const toSay = [first, sceneAfter(one, first, unsaid)].find((scene) => scene && unsaid(scene)) ?? next?.scene ?? first;

  const soundRow = el("a", { className: "row", href: to.sound(one) });
  function refresh() {
    const { voice, why } = app.sound.about(one);
    const now = { "": T.sound.rowOn(voice?.name), off: T.sound.rowOff, none: T.sound.rowNone, looking: T.sound.looking }[why];
    soundRow.replaceChildren(el("span", {}, el("b", {}, T.sound.title), el("span", {}, now)), icon("open"));
  }
  refresh();

  return {
    title: one.name,
    refresh,
    node: el("div", { className: "screen language-screen" },
      el("div", { className: "column" },
        el("header", { className: "place-top" }, SIGNS[one.id] && drawing(SIGNS[one.id]()), backButton(app, T.back)),
        el("div", { className: "place-name" }, heading(one.name), el("p", {}, one.detail)),
        next && nextPanel(next),
        others.length > 0 && el("section", { className: "panel scenes" }, el("h2", {}, T.language.more), el("ul", {}, others.map(sceneRow)))),
      el("div", { className: "column" },
        letters,
        el("div", { className: "rows" },
          row(T.practice.row, toSay.title, to.practice(one, toSay)),
          row(T.round.title, T.round.row, to.round(one), next ? "" : "main"),
          one.numbers && row(one.numbers.title, sentence(one, one.numbers.list.slice(0, PREVIEW).map((number) => number.sign).join(" ")), to.numbers(one)),
          el("button", { type: "button", className: "row", "aria-haspopup": "dialog", onclick: (event) => app.openStuck(one, event.currentTarget) },
            el("span", {}, el("b", {}, T.stuck.title), el("span", {}, sentence(one, one.stuck.map((line) => line.means).join(" ")))), icon("open")),
          soundRow))),
  };
}
