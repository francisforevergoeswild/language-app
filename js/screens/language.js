// The page of a language: the scene first, then the letters, the lines for when you are stuck, the sound.

import { SIGNS } from "../fronts.js";
import { scenesOf } from "../languages.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { backButton, drawing, el, heading, icon, link, sentence, writing } from "../ui.js";

export function language(app, { language: one }) {
  const { store } = app;
  const scenes = scenesOf(one);
  const keyOf = (scene) => `${one.id}/${scene.id}`;
  // Only one button on the page is the big one: the first scene that is not finished, or the letters.
  const next = scenes.find((scene) => !store.state.finished[keyOf(scene)]);

  const sceneCard = (scene) => {
    const all = scene.lines.length;
    const place = store.placeIn(keyOf(scene), all);
    const kind = scene === next ? "main" : "";
    const go = place.open === all
      ? link(T.language.again, to.scene(one, scene), { kind, onclick: () => store.remember("places", { [keyOf(scene)]: {} }) })
      : link(place.open > 1 ? T.language.goOn(place.open, all) : T.language.start, to.scene(one, scene), { kind });
    return el("section", { className: "panel scene-panel" }, el("h2", {}, scene.title), el("p", {}, scene.goal), go);
  };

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
      el("header", { className: "place-top" }, SIGNS[one.id] && drawing(SIGNS[one.id]()), backButton(app, T.back)),
      el("div", { className: "place-name" }, heading(one.name), el("p", {}, one.detail)),
      el("div", { className: "scenes" }, scenes.map(sceneCard)),
      el("section", { className: "panel letters-panel" },
        el("h2", {}, one.lettersTitle),
        el("ul", { className: "tiles" }, one.letters.map((letter) => el("li", {},
          el("a", { className: "tile", href: to.letters(one, letter) }, writing(one, letter.letter), el("span", {}, letter.name))))),
        link(T.language.learnLetters, to.letters(one), { kind: next ? "" : "main" })),
      el("div", { className: "rows" },
        el("button", { type: "button", className: "row", "aria-haspopup": "dialog", onclick: (event) => app.openStuck(one, event.currentTarget) },
          el("span", {}, el("b", {}, T.stuck.title), el("span", {}, sentence(one, one.stuck.map((line) => line.means).join(" ")))), icon("open")),
        soundRow)),
  };
}
