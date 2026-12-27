// A conversation with the learner in it. The app plays the other person. When it is your turn there is an
// empty bubble: say your line out loud, and only then look.

import { changesWithPeople } from "../languages.js";
import { answerOf, hintOf, meansOf, writingOf } from "../line.js";
import { listenButtons, peopleChoice, picture, pronunciation, soundNote, stageDirection, topBar, versionParts } from "../parts.js";
import { keyOf, sceneAfter, standOf } from "../progress.js";
import { to } from "../route.js";
import { T } from "../texts.js";
import { bringIntoSight, button, el, heading, link, present, writing } from "../ui.js";

export function practice(app, { language, scene: one }) {
  const { store } = app;
  const { lines } = one;

  // -------------------------------------------------------------- where we are

  // Which lines are played: all of them, and later only the ones that were "Not yet".
  const everyLine = [...lines.keys()];
  let script = everyLine;
  let at = 0;
  let step = "start"; // start, theirs, pick, ask, shown, end
  let picks = {}; // which answer the learner gives, by line
  let notYet = [];
  let meaning = false; // the meaning of their line was asked for
  let hint = false;

  const line = () => lines[script[at]];
  const versionAt = (i) => answerOf(lines[i], store.state.people, picks[i]);

  // Goes on to the next line, or to the end. It runs inside the tap, because an iPhone only speaks from there.
  function enter(place) {
    app.sound.stop();
    at = place;
    meaning = false;
    hint = false;
    if (at === script.length) {
      step = "end";
      if (!notYet.length) store.remember("practiced", { [keyOf(language, one)]: true });
    } else {
      step = line().who === "them" ? "theirs" : line().choices && !(script[at] in picks) ? "pick" : "ask";
    }
    move();
    if (step === "theirs") listening?.children[0].click();
  }
  function start() {
    script = everyLine;
    notYet = [];
    picks = {};
    enter(0);
  }
  // Only the lines that were "Not yet", with the same answers.
  function tryAgain() {
    script = notYet;
    notYet = [];
    enter(0);
  }
  function judge(said) {
    if (!said) notYet.push(script[at]);
    enter(at + 1);
  }

  // -------------------------------------------------------------- what is on the stage

  // The earlier lines, small, so it stays one conversation.
  const past = (i) => el("li", { className: `line past ${lines[i].who === "them" ? "them" : "you"}` },
    el("div", { className: "card" }, el("p", { className: "only-read" }, lines[i].who === "them" ? T.scene.hear : T.scene.say),
      pronunciation(app, language, versionAt(i).say), el("p", { className: "means" }, meansOf(lines[i], versionAt(i)))));

  const who = (text) => el("h2", { className: "who" }, text);
  // Something that is only there when the learner asks for it. The rest of the stage stays as it is, so a
  // voice that is reading goes on.
  function uncover(place, ...parts) {
    const node = el("div", { className: "uncovered", tabindex: "-1" }, ...parts);
    place.replaceChildren(node);
    return node;
  }
  function uncoverNow(...all) {
    uncover(...all).focus({ preventScroll: true });
    bringIntoSight(stage, bar);
  }

  let listening = null; // the Listen buttons of their line
  let hintPlace = null;
  const hintParts = () => [el("p", { className: "hint" }, T.practice.startsWith), pronunciation(app, language, hintOf(versionAt(script[at]).say))];

  const STAGE = {
    theirs() {
      const version = versionAt(script[at]);
      const means = meansOf(line(), version);
      const meaningParts = el("p", { className: "means" }, means);
      const place = el("div", {});
      if (meaning) uncover(place, meaningParts);
      else place.append(button(T.practice.meaning, () => { meaning = true; uncoverNow(place, meaningParts); }, { kind: "quiet" }));
      listening = listenButtons(app, language, { ...version, means });
      return el("div", { className: "card" },
        el("div", { className: "line-top" }, who(T.scene.hear), listening),
        pronunciation(app, language, version.say),
        writing(language, writingOf(version), { tag: "p" }), place);
    },
    pick() {
      return el("div", { className: "card empty" }, who(T.practice.pick),
        el("div", { className: "picks" }, line().choices.map((choice, i) => button([el("span", {}, choice.label), el("span", {}, choice.means)], () => {
          picks[script[at]] = i;
          step = "ask";
          move();
        }))));
    },
    ask() {
      hintPlace = el("div", {});
      if (hint) uncover(hintPlace, hintParts());
      return el("div", { className: "card empty" }, who(T.practice.yourTurn),
        el("p", { className: "to-say" }, meansOf(line(), versionAt(script[at]))), hintPlace);
    },
    shown() {
      const version = versionAt(script[at]);
      const means = meansOf(line(), version);
      return el("div", { className: "card" },
        el("div", { className: "line-top" }, who(T.scene.say), listenButtons(app, language, { ...version, means })),
        versionParts(app, language, version, means));
    },
  };

  const BAR = {
    start: () => [button(T.practice.start, start, { kind: "main" })],
    theirs: () => [button(lines[script[at + 1]]?.who === "you" ? T.practice.answer : T.practice.goOn, () => enter(at + 1), { kind: "main" })],
    pick: () => [],
    ask: () => [button(T.practice.show, () => { step = "shown"; move(); }, { kind: "main" })],
    shown: () => [el("div", { className: "two" }, button(T.practice.notYet, () => judge(false)), button(T.practice.said, () => judge(true), { kind: "main" }))],
  };

  // -------------------------------------------------------------- the end

  function ending() {
    // First a conversation that is new, and after all of them one that was not said yet.
    const fresh = sceneAfter(language, one, (scene) => !standOf(store, language, scene).read);
    const unsaid = sceneAfter(language, one, (scene) => !standOf(store, language, scene).said);
    const onward = (kind) => (fresh ? link(T.scene.nextScene, to.scene(language, fresh), { kind })
      : unsaid ? link(T.scene.nextScene, to.practice(language, unsaid), { kind }) : link(T.round.title, to.round(language), { kind }));
    if (notYet.length) {
      return el("section", { className: "panel left" },
        el("h2", {}, T.practice.left), el("p", {}, T.practice.leftHint),
        el("ul", {}, notYet.map((i) => el("li", {}, pronunciation(app, language, versionAt(i).say), el("p", { className: "means" }, meansOf(lines[i], versionAt(i)))))),
        el("div", { className: "finish-buttons" }, button(T.practice.tryAgain, tryAgain, { kind: "main" }), onward("")));
    }
    return el("section", { className: "finish" },
      el("h2", {}, T.practice.done(language.name)), el("p", {}, T.scene.canNow(one.goal)),
      el("div", { className: "finish-buttons" }, onward("main"), button(T.practice.again, start)));
  }

  // -------------------------------------------------------------- the page

  const where = el("p", { className: "where" });
  const said = el("ol", { className: "lines", "aria-label": T.scene.lines });
  const stage = el("section", { className: "stage", tabindex: "-1" });
  const bar = el("div", { className: "bar" });
  const stuck = button(T.stuck.title, (event) => app.openStuck(language, event.currentTarget), { kind: "quiet", "aria-haspopup": "dialog" });
  const hintButton = button(T.practice.hint, () => {
    hint = true;
    hintButton.hidden = true;
    uncoverNow(hintPlace, hintParts());
  }, { kind: "quiet" });
  const more = el("div", { className: "bar-more" }, hintButton, stuck);

  const people = changesWithPeople(language) && peopleChoice(app);
  const whoTalks = people && el("details", { className: "how-to who-talks", open: true }, el("summary", {}, T.practice.who), people.node);
  const how = el("p", { className: "intro" }, T.practice.how);
  const note = el("div");

  function draw() {
    const playing = !["start", "end"].includes(step);
    where.textContent = playing ? T.scene.where(at + 1, script.length) : "";
    how.hidden = step !== "start";
    note.hidden = step !== "start";
    said.replaceChildren(...script.slice(0, at).map(past));
    said.hidden = step === "end" || at === 0;
    stage.hidden = step === "start";
    stage.className = playing ? `stage line ${line().who === "them" ? "them" : "you"}` : "stage";
    stage.replaceChildren(...present(playing ? [stageDirection(line()), STAGE[step]()] : step === "end" ? [ending()] : []));
    hintButton.hidden = !(step === "ask" && !hint && hintOf(versionAt(script[at]).say));
    bar.hidden = step === "end";
    if (step !== "end") bar.replaceChildren(...BAR[step](), ...(playing ? [more] : []));
  }
  // Something new is on the stage. It gets the focus, so a screen reader reads it.
  function move() {
    if (whoTalks) whoTalks.open = false; // out of the way, and still one tap away
    draw();
    stage.classList.add("new");
    stage.focus({ preventScroll: true });
    bringIntoSight(stage, bar);
  }
  function refresh() {
    people?.sync?.();
    note.replaceChildren(...present([soundNote(app, language)]));
    draw();
  }
  refresh();

  return {
    title: `${T.practice.sayIt}: ${one.title}`,
    refresh,
    node: el("div", { className: "screen scene-screen practice-screen" },
      topBar(app, language, where),
      el("div", { className: "scene-top" }, picture(language, one),
        el("div", { className: "scene-title" }, heading(one.title), el("p", {}, T.practice.sayIt))),
      how, whoTalks, note, said, stage, bar),
  };
}
