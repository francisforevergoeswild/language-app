// The two practices: a conversation with the learner in it, and a round of letters.

import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { practice } from "../js/screens/practice.js";
import { round } from "../js/screens/round.js";
import { T } from "../js/texts.js";
import { FULL, PLAIN } from "./lessons.mjs";
import { ARABIC_VOICE, has, memory, openPage, pretendApp, says, tag } from "./page.mjs";

beforeEach(openPage);

const open = (app, scene = FULL.scene, language = FULL) => app.show(practice, { language, scene });
const stageOf = (node) => node.one(has("stage"));
const barOf = (node) => node.one(has("bar"));
const shownIn = (node) => node.all((one) => one.tag === "button" && !one.hidden).map((one) => one.textContent);
const press = (node, text) => {
  const found = node.all(says(text)).find((one) => !one.hidden);
  assert.ok(found, `no button "${text}" among ${shownIn(node)}`);
  found.click();
};
const pressAll = (node, ...texts) => texts.forEach((text) => press(node, text));

test("the app plays the other person, and the meaning waits until it is asked for", () => {
  const node = open(pretendApp());
  assert.equal(stageOf(node).hidden, true);
  assert.match(node.textContent, /say your line out loud first/);
  press(node, T.practice.start);
  assert.match(stageOf(node).textContent, /^You hear.*AH-la.*كلمة/s);
  assert.ok(!stageOf(node).textContent.includes("Welcome."));
  press(node, T.practice.meaning);
  assert.ok(stageOf(node).textContent.includes("Welcome."));
});

test("on your turn there is only the meaning, then a hint if you want one, then the whole line", () => {
  const node = open(pretendApp());
  pressAll(node, T.practice.start, T.practice.answer);
  assert.equal(stageOf(node).textContent, "Your turn. Say:I want bread.");
  assert.ok(stageOf(node).one(has("empty")));
  press(node, T.practice.hint);
  assert.match(stageOf(node).textContent, /It starts withBED-dak$/);
  assert.ok(!shownIn(barOf(node)).includes(T.practice.hint));
  press(node, T.practice.show);
  assert.match(stageOf(node).textContent, /^You sayBED-dak KHUB-izI want bread\.كلمة$/);
  assert.deepEqual(shownIn(barOf(node)), [T.practice.notYet, T.practice.said, T.stuck.title]);
});

test("an answer is picked first and said then, the stage direction stays, and the earlier lines stand above", () => {
  const node = open(pretendApp());
  pressAll(node, T.practice.start, T.practice.answer, T.practice.show, T.practice.said);
  assert.match(stageOf(node).textContent, /^The till\.Your turn\. Pick your answer:/);
  press(node, "NoNo, thank you.");
  assert.equal(stageOf(node).textContent, "The till.Your turn. Say:No, thank you.");
  press(node, T.practice.show);
  assert.match(stageOf(node).textContent, /LA, SHOOK-ran/);
  const past = node.all(has("past"));
  assert.deepEqual(past.map((one) => one.textContent), ["You hearAH-laWelcome.", "You sayBED-dak KHUB-izI want bread."]);
});

test("the end lists what was not yet said, plays only those lines again, and then remembers the conversation", () => {
  const app = pretendApp();
  const node = open(app);
  const whole = [T.practice.start, T.practice.answer, T.practice.show, T.practice.notYet, "YesYes, please.", T.practice.show, T.practice.notYet, T.practice.goOn];
  pressAll(node, ...whole);
  assert.match(stageOf(node).textContent, /BED-dak KHUB-iz.*EH.*Yes, please\./s);
  assert.ok(!stageOf(node).textContent.includes("You can now"));
  assert.ok(!/[0-9]/.test(stageOf(node).textContent), "no score");
  assert.equal(barOf(node).hidden, true);
  assert.deepEqual(app.store.state.practiced, {});

  press(node, T.practice.tryAgain);
  assert.equal(node.one(has("where")).textContent, "Line 1 of 2");
  pressAll(node, T.practice.show, T.practice.said);
  assert.match(stageOf(node).textContent, /Say:Yes, please\./, "the same answer as before, without picking again");
  pressAll(node, T.practice.show, T.practice.notYet, T.practice.tryAgain, T.practice.show, T.practice.said);
  assert.match(stageOf(node).textContent, /That was you, speaking Full.*You can now buy bread and leave\./s);
  assert.deepEqual(app.store.state.practiced, { "full/shop": true });
  assert.equal(stageOf(node).one(has("main")).getAttribute("href"), "#/full/scene/taxi");
});

test("after the end: a new conversation, then one that was not said yet, then the letters", () => {
  const kept = memory();
  const app = pretendApp({ kept });
  const sayIt = () => {
    const node = open(app, FULL.scenes[1]);
    pressAll(node, T.practice.start, T.practice.show, T.practice.said, T.practice.goOn);
    return stageOf(node).one(has("main")).getAttribute("href");
  };
  assert.equal(sayIt(), "#/full/scene/shop");
  app.store.remember("finished", { "full/shop": true, "full/taxi": true });
  assert.equal(sayIt(), "#/full/practice/shop");
  app.store.remember("practiced", { "full/shop": true, "full/taxi": true });
  assert.equal(sayIt(), "#/full/practice/letters");
});

test("the people choices work in the middle of a practice, without losing the place", () => {
  const app = pretendApp();
  const node = open(app);
  pressAll(node, T.practice.start, T.practice.answer, T.practice.show);
  node.all(tag("input")).find((input) => input.value === "woman").choose();
  assert.match(stageOf(node).textContent, /BED-dik/);
  assert.equal(node.one(has("where")).textContent, "Line 2 of 4");
  press(node, T.stuck.title);
  assert.deepEqual(app.opened, ["stuck"]);
  const plain = open(app, PLAIN.scene, PLAIN);
  assert.equal(plain.one(has("people")), undefined, "a language where nothing would change");
});

test("a voice reads their line inside the tap, and stops when it is your turn", () => {
  const app = pretendApp({ voices: [ARABIC_VOICE], languages: [FULL] });
  const node = open(app);
  press(node, T.practice.start);
  assert.equal(app.speech.read.length, 0, "the sound is off");
  app.sound.turn(FULL, true);
  press(open(app), T.practice.start);
  assert.equal(app.speech.read.length, 1);
  assert.equal(app.speech.speaking, true);
  press(app.screen.node, T.practice.meaning);
  assert.equal(app.speech.speaking, true, "the meaning does not cut the voice off");
  press(app.screen.node, T.practice.answer);
  assert.equal(app.speech.speaking, false);
  press(app.screen.node, T.practice.show);
  assert.equal(app.speech.read.length, 1, "your own line is only read when you ask for it");
  assert.equal(stageOf(app.screen.node).all(has("listen")).length, 2);
});

// ---------------------------------------------------------------- the letters

const boardOf = (node) => node.one(has("board"))?.textContent;

test("a round asks a letter, shows everything about it, and goes on", () => {
  const app = pretendApp();
  const node = app.show(round, { language: FULL });
  assert.equal(boardOf(node), "ع");
  assert.equal(node.one(has("where")).textContent, "8 to go");
  assert.equal(node.one(has("answer-parts")), undefined);
  press(node, T.round.show);
  assert.match(node.one(has("answer-parts")).textContent, /^ainShort ain.*In a word.*ain-ba.*word of ain/s);
  press(node, T.round.making);
  assert.equal(app.opened[0].id, "ain");
  press(node, T.round.knew);
  assert.equal(boardOf(node), "ح");
  assert.equal(node.one(has("where")).textContent, "7 to go");
});

test("Not yet comes back in the same round, and counts for the next one even if it is known then", () => {
  const kept = memory();
  const app = pretendApp({ kept });
  const node = app.show(round, { language: FULL });
  const answer = (text) => pressAll(node, T.round.show, text);
  answer(T.round.notYet);
  const seen = [];
  while (boardOf(node)) {
    seen.push(boardOf(node));
    answer(T.round.knew);
  }
  assert.equal(seen.indexOf("ع"), 3, "after three others");
  assert.equal(seen.length, 8);
  assert.equal(node.all(has("tile")).length, 8);
  assert.ok(!/[0-9]/.test(stageOf(node).textContent), "no score");
  press(node, T.round.another);
  assert.equal(boardOf(node), "ع", "last time it was not known at once");
  pressAll(node, T.round.show, T.round.knew);
  assert.equal(boardOf(node), "ز", "then the letters that are new");
  assert.deepEqual(Object.keys(pretendApp({ kept }).store.state.letters), ["full/letter"]);
});

test("the learner picks the alphabet, each one has its own memory, and the phone remembers the choice", () => {
  const kept = memory();
  let node = pretendApp({ kept }).show(round, { language: FULL });
  const second = () => node.all(tag("input")).find((input) => input.value === "twin");
  assert.ok(!second().checked);
  second().choose();
  assert.equal(boardOf(node), "غ", "the twin is on the sign now");
  assert.equal(node.one(has("where")).textContent, "7 to go", "letters without a twin are not asked");
  pressAll(node, T.round.show);
  assert.match(node.one(has("twin")).textContent, /^ع/);
  press(node, T.round.knew);
  const app = pretendApp({ kept });
  node = app.show(round, { language: FULL });
  assert.equal(second().checked, true);
  assert.deepEqual(Object.keys(app.store.state.letters), ["full/twin"]);
});

test("a language with one alphabet and two letters has a round too", () => {
  const node = pretendApp().show(round, { language: PLAIN });
  assert.equal(node.one(tag("fieldset")), undefined);
  assert.equal(node.one(has("where")).textContent, "2 to go");
  pressAll(node, T.round.show, T.round.knew);
  assert.equal(node.one(has("where")).textContent, "The last one");
  pressAll(node, T.round.show, T.round.knew);
  assert.ok(node.one(says(T.round.another)));
});
