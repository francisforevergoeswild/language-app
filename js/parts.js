// The parts that more than one screen shows: a pronunciation, a line, a letter card, the two people choices.

import { STRIPS } from "./fronts.js";
import { cardOf } from "./languages.js";
import { readSay, versionOf, writingOf } from "./line.js";
import { to } from "./route.js";
import { T } from "./texts.js";
import { backButton, drawing, el, icon, sentence, writing } from "./ui.js";

// The way back, and the strip of the place under it.
export const topBar = (app, language, ...more) => el("header", { className: "top" },
  el("div", { className: "top-row" }, backButton(app, T.back), ...more), STRIPS[language.id] && drawing(STRIPS[language.id]()));

// ---------------------------------------------------------------- how to say it

// The loud beats are bold. Underlined letters are buttons that open the card of their sound.
export function pronunciation(app, language, say) {
  const words = readSay(say);
  const even = !words.flat().some((beat) => beat.loud); // no loud beat at all, like in Japanese
  const piece = ({ letters, card }) => {
    const found = card && cardOf(language, card);
    if (!found) return letters;
    return el("button", {
      type: "button", className: "sound", "aria-haspopup": "dialog", "aria-label": T.letters.open(letters, found.name),
      onclick: (event) => app.openCard(language, found, event.currentTarget),
    }, letters);
  };
  // The dash belongs to the beat before it, so a new row never starts with one.
  const beat = ({ pieces, loud }, i, word) => el("span", { className: "beat" },
    el(loud ? "b" : "span", {}, pieces.map(piece)), i < word.length - 1 && el("span", { className: "gap" }, "-"));
  return el("p", { className: `say${even ? " even" : ""}` }, words.map((word, i) => [
    i > 0 && " ",
    el("span", { className: "word" }, word.map(beat)),
  ]));
}

// "Listen" and "Slow", or nothing when there is no voice for this language or its sound is off.
export function listenButtons(app, language, version) {
  const { why, online } = app.sound.about(language);
  if (why) return null;
  return playButtons((options) => app.sound.line(language, version, options), app.sound.stop, version.means, online);
}

// "play" starts reading and answers whether it did. A second tap on the same button stops it.
export function playButtons(play, stop, about, online = false) {
  const problem = el("span", { className: "problem", role: "status" });
  const one = (text, slow) => {
    const node = el("button", { type: "button", className: "listen", "aria-label": `${text}: ${about}`, onclick: () => {
      problem.textContent = "";
      if (node.classList.contains("playing")) return stop();
      const started = play({ slow, onEnd: (failed) => {
        node.classList.remove("playing");
        if (failed) problem.textContent = online ? T.sound.failedOnline : T.sound.failed;
      } });
      node.classList.toggle("playing", started);
    } }, !slow && icon("listen"), el("span", {}, text));
    return node;
  };
  return el("div", { className: "listening" }, one(T.sound.listen, false), one(T.sound.slow, true), problem);
}

// One short line that says why there are no Listen buttons, or that the voice is Google's. Empty while
// there is nothing to explain.
export function soundNote(app, language) {
  const { why, online } = app.sound.about(language);
  const text = { "": online && T.sound.lineOnline, off: T.sound.lineOff(language.name), none: T.sound.lineNone(language.name) }[why];
  return text ? el("p", { className: "sound-note" }, text, " ", el("a", { href: to.sound(language) }, T.sound.title)) : null;
}

// ---------------------------------------------------------------- a line

// One version of a line, in the order a learner needs it: say it, know what it means, see it written.
function versionParts(app, language, version, means) {
  return [
    pronunciation(app, language, version.say),
    el("p", { className: "means" }, means),
    writing(language, writingOf(version), { tag: "p" }),
    (version.kana || version.romaji) && el("dl", { className: "spellings" },
      version.kana && el("div", {}, el("dt", {}, T.scene.kana), writing(language, version.kana, { tag: "dd" })),
      version.romaji && el("div", {}, el("dt", {}, T.scene.romaji), el("dd", {}, version.romaji))),
  ];
}

const labeled = (language, label, text) => text && el("p", { className: "aside" }, el("b", {}, label), " ", sentence(language, text));

// Everything inside a line. "name" keeps the answers of different lines apart, "picked" is the chosen one.
export function lineParts(app, language, line, { name, picked, onPick }) {
  const theirs = line.who === "them";
  const who = el("h3", { className: "who" }, theirs ? T.scene.hear : T.scene.say);
  const after = [labeled(language, T.scene.literally, line.literally), labeled(language, T.scene.tip, line.tip ?? line.note)];
  const before = line.before && el("p", { className: "before" }, line.before);
  if (line.choices) return [before, el("div", { className: "card" }, who, answers(app, language, line, { name, picked, onPick }), after)];
  const version = versionOf(line, app.store.state.people);
  return [before, el("div", { className: "card" },
    el("div", { className: "line-top" }, who, listenButtons(app, language, { ...version, means: line.means })),
    versionParts(app, language, version, line.means), after)];
}

// Both answers stay in sight. The radio button is there for the keyboard and for screen readers,
// and a tap anywhere on an answer picks it too.
function answers(app, language, line, { name, picked, onPick }) {
  const nodes = line.choices.map((choice, i) => {
    const input = el("input", { type: "radio", name, checked: i === picked, onchange: () => pick(i) });
    return el("div", { className: "answer", onclick: (event) => {
      if (event.target.closest("button, a, label, input")) return;
      input.checked = true;
      pick(i);
    } },
    el("div", { className: "line-top" },
      el("label", {}, input, el("span", {}, choice.label)),
      listenButtons(app, language, choice)),
    versionParts(app, language, choice, choice.means));
  });
  const show = (chosen) => nodes.forEach((node, i) => {
    node.classList.toggle("picked", i === chosen);
    node.classList.toggle("other", Number.isInteger(chosen) && i !== chosen);
  });
  function pick(i) {
    show(i);
    onPick(i);
  }
  show(picked);
  return el("fieldset", { className: "answers" }, el("legend", {}, T.scene.answers), nodes);
}

// ---------------------------------------------------------------- the two people choices

let groups = 0;

export function peopleChoice(app) {
  const inputs = [];
  const row = (which) => {
    const name = `people-${which}-${++groups}`;
    return el("fieldset", { className: "people-row" },
      el("legend", {}, T.people[which]),
      el("div", { className: "switch" }, ["man", "woman"].map((value) => {
        const input = el("input", { type: "radio", name, value, onchange: () => app.setPeople(which, value) });
        inputs.push({ which, value, input });
        return el("label", {}, input, el("span", {}, T.people.choices[which][value]));
      })));
  };
  const node = el("div", { className: "people" }, row("say"), row("hear"));
  // The same two choices can be on the page twice, so each one shows what counts now.
  const sync = () => inputs.forEach(({ which, value, input }) => { input.checked = app.store.state.people[which] === value; });
  sync();
  return { node, sync };
}

// ---------------------------------------------------------------- a letter

// A letter of Arabic looks different in each place of a word. A joiner without a width makes the
// phone draw the letter as if it had a neighbor.
const JOIN = "\u200d";
export const shapesOf = (letter) => [
  [T.letters.alone, letter], [T.letters.start, letter + JOIN], [T.letters.middle, JOIN + letter + JOIN], [T.letters.end, JOIN + letter],
];

// "level" is the heading level of the parts below the name.
export function letterCard(app, language, card, { level = "h3" } = {}) {
  const { word } = card;
  return [
    language.lang === "ar" && el("div", { className: "shapes" },
      el(level, {}, T.letters.shapes),
      el("dl", {}, shapesOf(card.letter).map(([place, shape]) => el("div", {}, el("dt", {}, place), writing(language, shape, { tag: "dd" }))))),
    card.twin && el("p", { className: "twin" }, writing(language, card.twin), el("span", {}, T.letters.twin)),
    el(level, {}, T.letters.how),
    el("ol", { className: "steps" }, card.how.map((step) => el("li", {}, sentence(language, step)))),
    el(level, {}, T.letters.mistake),
    el("p", {}, sentence(language, card.mistake)),
    card.also && [el(level, {}, T.letters.also), el("p", {}, sentence(language, card.also))],
    word && el("div", { className: "word-example" },
      el("div", { className: "line-top" }, el(level, {}, T.letters.word), listenButtons(app, language, word)),
      versionParts(app, language, word, word.means)),
  ];
}
