// A short round of letters. One big letter on the sign of the shop: say its sound, then look.

import { BOARDS } from "../fronts.js";
import { letterTiles, listenButtons, topBar, versionParts } from "../parts.js";
import { askLater, roundOf } from "../progress.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { bringIntoSight, button, drawing, el, heading, link, present, writing } from "../ui.js";

let groups = 0;

export function round(app, { language }) {
  const { store } = app;
  const alphabets = language.alphabets ?? [];
  const known = (id) => alphabets.some((one) => one.id === id);
  let alphabet = known(store.state.alphabet[language.id]) ? store.state.alphabet[language.id] : alphabets[0]?.id ?? "letter";
  let asked = []; // the letters of this round
  let queue = []; // the ones still to come, the first one is on the sign
  let answered = new Set();
  let shown = false;

  const key = () => `${language.id}/${alphabet}`;
  function begin() {
    asked = roundOf(language.letters.filter((letter) => letter[alphabet]), store.lettersIn(key()));
    queue = [...asked];
    answered = new Set();
    shown = false;
  }
  // The first answer of a round is the one that counts for the next round.
  function answer(knew) {
    const [letter, ...rest] = queue;
    if (!answered.has(letter.id)) store.remember("letters", { [key()]: { ...store.lettersIn(key()), [letter.id]: { at: Date.now(), again: !knew } } });
    answered.add(letter.id);
    queue = knew ? rest : askLater(rest, letter);
    shown = false;
    move();
  }

  // -------------------------------------------------------------- what is on the stage

  function answerParts(letter) {
    const second = letter[alphabet === "twin" ? "letter" : "twin"];
    return el("div", { className: "answer-parts" },
      el("p", { className: "say even" }, letter.name),
      letter.short && el("p", { className: "means" }, letter.short),
      second && el("p", { className: "twin" }, writing(language, second), el("span", {}, T.round.otherAlphabet)),
      letter.word && el("div", { className: "word-example" },
        el("div", { className: "line-top" }, el("h2", { className: "who" }, T.letters.word), listenButtons(app, language, letter.word)),
        versionParts(app, language, letter.word, letter.word.means)));
  }

  function draw() {
    const [letter] = queue;
    stage.classList.toggle("shown", shown);
    where.textContent = letter ? T.round.toGo(queue.length) : "";
    bar.hidden = !letter;
    if (!letter) {
      stage.replaceChildren(el("section", { className: "panel left" },
        el("h2", {}, T.round.done), el("p", {}, T.round.doneHint), letterTiles(language, asked),
        el("div", { className: "finish-buttons" },
          button(T.round.another, () => { begin(); move(); }, { kind: "main" }), link(T.letters.all, to.letters(language)))));
      return;
    }
    stage.replaceChildren(...present([
      el("div", { className: "board" }, BOARDS[language.id] && drawing(BOARDS[language.id]()), writing(language, letter[alphabet])),
      shown ? answerParts(letter) : el("p", { className: "to-say" }, T.round.ask),
    ]));
    bar.replaceChildren(...present([shown
      ? el("div", { className: "two" }, button(T.round.notYet, () => answer(false)), button(T.round.knew, () => answer(true), { kind: "main" }))
      : button(T.round.show, () => { shown = true; move(); }, { kind: "main" }),
    shown && el("div", { className: "bar-more" }, button(T.round.making, (event) => app.openCard(language, letter, event.currentTarget), { kind: "quiet", "aria-haspopup": "dialog" }))]));
  }
  function move() {
    app.sound.stop();
    draw();
    stage.focus({ preventScroll: true });
    bringIntoSight(stage, bar);
  }

  // -------------------------------------------------------------- the page

  const where = el("p", { className: "where" });
  const stage = el("section", { className: "stage letter-stage", tabindex: "-1" });
  const bar = el("div", { className: "bar" });
  const name = `alphabet-${++groups}`;
  const which = alphabets.length > 1 && el("fieldset", { className: "people-row" },
    el("legend", {}, T.round.which),
    el("div", { className: "switch" }, alphabets.map((one) => el("label", {},
      el("input", { type: "radio", name, value: one.id, checked: one.id === alphabet, onchange: () => {
        alphabet = one.id;
        store.remember("alphabet", { [language.id]: alphabet });
        begin();
        draw();
      } }), el("span", {}, one.name)))));
  begin();
  draw();

  return {
    title: T.round.title,
    refresh: draw,
    node: el("div", { className: "screen scene-screen practice-screen" },
      topBar(app, language, where),
      heading(T.round.title),
      which && el("div", { className: "people" }, which),
      stage, bar),
  };
}
