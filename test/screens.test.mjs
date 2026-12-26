// The screens, built on a pretend page: what is on them, and that new content shows up by itself.

import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import arabic from "../js/content/arabic.js";
import japanese from "../js/content/japanese.js";
import { home } from "../js/screens/home.js";
import { language } from "../js/screens/language.js";
import { letters } from "../js/screens/letters.js";
import { scene } from "../js/screens/scene.js";
import { sound } from "../js/screens/sound.js";
import { closeSheets, openCard, openStuck } from "../js/sheets.js";
import { readRoute, to } from "../js/route.js";
import { T } from "../js/texts.js";
import { glideBy } from "../js/ui.js";
import { ARABIC_VOICE, GOOGLE_VOICE, has, JAPANESE_VOICE, memory, openPage, pretendApp, says, tag } from "./page.mjs";

beforeEach(openPage);

const openScene = (app, one) => app.show(scene, { language: one, scene: one.scene });
const linesOn = (node) => node.all(has("line"));
const sayOf = (line) => line.all(has("say")).map((one) => one.textContent);
const plain = (say) => say.replace(/\{([^|{}]+)\|[a-z]+\}/g, "$1");

test("the first page has one way in for each language", () => {
  const node = pretendApp().show(home);
  assert.deepEqual(node.all(tag("a")).map((one) => one.getAttribute("href")), ["#/japanese", "#/arabic"]);
  assert.match(node.textContent, /English to Japanese.*English to Arabic/);
});

test("a scene opens with one line, unfolds one at a time, and ends with what the learner can do", () => {
  const app = pretendApp();
  const node = openScene(app, arabic);
  assert.equal(linesOn(node).length, 1);
  const finish = node.one(has("finish"));
  assert.equal(finish.hidden, true);
  for (let i = 2; i <= arabic.scene.lines.length; i++) {
    node.one(says(T.scene.next)).click();
    assert.equal(linesOn(node).length, i);
  }
  assert.equal(finish.hidden, false);
  assert.match(finish.textContent, /You can now buy a bottle of water, pay, and leave the way people there do\./);
  assert.equal(node.one(says(T.scene.next)).hidden, true);
  finish.one(says(T.scene.again)).click();
  assert.equal(linesOn(node).length, 1);
  assert.equal(finish.hidden, true);
});

test("every line says whose it is in words, and the parts stand in the right order", () => {
  const node = openScene(pretendApp(), japanese);
  node.one(says(T.scene.all)).click();
  linesOn(node).forEach((line, i) => {
    assert.equal(line.one(has("who")).textContent, japanese.scene.lines[i].who === "them" ? "You hear" : "You say");
  });
  const text = linesOn(node)[1].textContent;
  const { both, means, tip } = japanese.scene.lines[1];
  const order = [plain(both.say), means, both.jp, both.kana, both.romaji, tip].map((part) => text.indexOf(part));
  assert.ok(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1])), `${order} in ${text}`);
});

test("the literal meaning, the tip and the stage direction are there", () => {
  const app = pretendApp();
  let node = openScene(app, arabic);
  assert.match(linesOn(node)[0].textContent, /Word for word: May God give you strength\. ?Tip: Say it to a shopkeeper/);
  node = openScene(app, japanese);
  node.one(says(T.scene.all)).click();
  assert.equal(linesOn(node)[3].one(has("before")).textContent, japanese.scene.lines[3].before);
});

test("both people choices change the right lines on the page, without closing any", () => {
  const app = pretendApp();
  const node = openScene(app, arabic);
  node.one(says(T.scene.all)).click();
  const choice = (which, value) => node.all(tag("input")).find((input) => input.getAttribute("name")?.startsWith(`people-${which}`) && input.value === value);
  assert.deepEqual([choice("say", "man").checked, choice("hear", "man").checked], [true, true]);
  const shown = () => linesOn(node).map((line) => sayOf(line)[0]);
  const expected = (say, hear) => arabic.scene.lines.map((line) => plain((line.both ?? line[line.who === "them" ? hear : say]).say));
  assert.deepEqual(shown(), expected("man", "man"));
  choice("say", "woman").choose();
  assert.deepEqual(shown(), expected("woman", "man"));
  choice("hear", "woman").choose();
  assert.deepEqual(shown(), expected("woman", "woman"));
  choice("say", "man").choose();
  assert.deepEqual(shown(), expected("man", "woman"));
});

test("Japanese does not ask about people, because nothing would change", () => {
  assert.equal(openScene(pretendApp(), japanese).one(has("people")), undefined);
});

test("both answers are shown, a tap picks one, and the phone remembers it", () => {
  const kept = memory();
  let node = openScene(pretendApp({ kept }), japanese);
  node.one(says(T.scene.all)).click();
  const answers = () => linesOn(node)[4].all(has("answer"));
  assert.equal(answers().length, 2);
  assert.ok(answers().every((one) => !one.classList.contains("picked")));
  answers()[1].one(has("means")).click(); // somewhere on the answer, not on its little circle
  assert.deepEqual(answers().map((one) => one.classList.contains("picked")), [false, true]);
  node = openScene(pretendApp({ kept }), japanese);
  assert.equal(linesOn(node).length, japanese.scene.lines.length);
  assert.deepEqual(answers().map((one) => one.classList.contains("picked")), [false, true]);
});

test("How to read this is open the first time and folded away after", () => {
  const kept = memory();
  const howTo = () => openScene(pretendApp({ kept }), arabic).one(has("how-to")).getAttribute("open");
  assert.equal(howTo(), "");
  assert.equal(howTo(), null);
});

test("underlined letters open the card of their sound", () => {
  const app = pretendApp();
  const node = openScene(app, arabic);
  linesOn(node)[0].all(has("sound"))[1].click();
  assert.equal(app.opened[0].id, "taa");
  openCard(app, arabic, app.opened[0]);
  const card = document.body.one(tag("dialog"));
  assert.equal(card.open, true);
  assert.match(card.textContent, /Taa.*The heavy one.*Say t, but lay your tongue wide and flat/s);
  card.one(has("close")).click();
  assert.equal(document.body.one(tag("dialog")), undefined);
});

test("the lines for when you are stuck have the people choices too", () => {
  const app = pretendApp();
  openStuck(app, arabic);
  const sheet = document.body.one(tag("dialog"));
  assert.equal(linesOn(sheet).length, arabic.stuck.length);
  assert.ok(sheet.one(has("people")));
  assert.match(sheet.textContent, /SHWY rhymes with why\./);
  closeSheets();
  assert.equal(document.body.children.length, 0);
});

test("something that opens while the page still glides leads back to the new line", () => {
  const app = pretendApp();
  // A slow page: it only gets there when it is told to be there at once.
  window.scrollTo = (first, y) => {
    if (typeof first !== "object") window.scrollY = y;
    else if (first.behavior === "instant") window.scrollY = first.top;
  };
  window.scrollY = 100;
  glideBy(300);
  assert.equal(window.scrollY, 100);
  openStuck(app, arabic);
  assert.equal(window.scrollY, 400);
  window.scrollY = 90; // some phones move the page when a dialog closes
  document.body.one(has("close")).click();
  assert.equal(window.scrollY, 400);
});

test("a letter shows its shapes in Arabic and its twin in Japanese", () => {
  const app = pretendApp();
  const [ain] = app.show(letters, { language: arabic }).all(tag("article"));
  assert.deepEqual(ain.one(has("shapes")).all(tag("dd")).map((one) => one.textContent), ["ع", "ع\u200d", "\u200dع\u200d", "\u200dع"]);
  assert.ok(ain.all(has("writing")).every((one) => one.getAttribute("lang") === "ar" && one.getAttribute("dir") === "rtl"));
  const [a] = app.show(letters, { language: japanese }).all(tag("article"));
  assert.equal(a.one(has("twin")).textContent, "アThe same sound in the other alphabet, used for foreign words");
  assert.equal(a.one(has("shapes")), undefined);
});

test("the Listen buttons are there only with a voice and with the sound on, and a line says why not", () => {
  const app = pretendApp({ voices: [JAPANESE_VOICE, ARABIC_VOICE] });
  const listens = (node) => node.all(has("listen")).length;
  let node = openScene(app, japanese);
  assert.equal(listens(node), 2);
  assert.equal(node.one(has("sound-note")), undefined);
  linesOn(node)[0].one(has("listen")).click();
  assert.equal(app.speech.read[0].text, japanese.scene.lines[0].both.jp);
  node = openScene(app, arabic);
  assert.equal(listens(node), 0);
  assert.match(node.one(has("sound-note")).textContent, /The Arabic sound is off\./);
  app.sound.turn(arabic, true);
  assert.equal(listens(node), 2, "right away, on the page that is open");

  app.speech.arrive([ARABIC_VOICE]);
  node = openScene(app, japanese);
  assert.equal(listens(node), 0);
  assert.match(node.one(has("sound-note")).textContent, /there is no Japanese voice/);
});

test("the sound check lists only the voices of the language, and turns the sound on", () => {
  const app = pretendApp({ voices: [JAPANESE_VOICE, ARABIC_VOICE] });
  const node = app.show(sound, { language: arabic });
  assert.equal(node.one(has("voices")).children.length, 1);
  assert.match(node.textContent, /Majed.*Saudi Arabia/);
  assert.ok(node.textContent.includes(arabic.voice.note));
  assert.ok(!/[\u064b-\u0652]/.test(node.textContent), "no vowel marks on the screen");
  const turn = node.all(tag("input")).find((input) => input.getAttribute("role") === "switch");
  assert.equal(turn.checked, false);
  node.one(has("listen")).click();
  assert.equal(app.speech.read[0].text, arabic.voice.sample);
  turn.choose();
  assert.equal(app.sound.about(arabic).why, "");
});

test("where Google's voice reads, the app says so: next to the lines, in the sound check, and when it fails", () => {
  const app = pretendApp({ voices: [GOOGLE_VOICE] });
  let node = openScene(app, japanese);
  assert.equal(node.one(has("sound-note")).textContent, "The Google voice reads the lines, over the internet. Sound check");
  linesOn(node)[0].one(has("listen")).click();
  app.speech.read[0].onerror({ error: "network" });
  assert.match(linesOn(node)[0].one(has("problem")).textContent, /needs the internet/);

  node = app.show(sound, { language: japanese });
  assert.match(node.one(has("intro")).textContent, /is sent to Google/);
  assert.ok(!node.textContent.includes(japanese.voice.note), "not: nothing is sent anywhere");
  app.speech.arrive([JAPANESE_VOICE, GOOGLE_VOICE]);
  assert.equal(node.one(has("intro")).textContent, japanese.voice.note, "right away, when the device gets its own");
});

test("without a Japanese voice the sound check points to Chrome, and for Arabic it does not", () => {
  const app = pretendApp({ voices: [{ ...GOOGLE_VOICE, lang: "fr-FR" }] });
  assert.match(app.show(sound, { language: japanese }).textContent, /phone or computer.*open this page in Chrome/);
  assert.ok(!app.show(sound, { language: arabic }).textContent.includes("Chrome"));
});

test("the sound check says what to do when there is no voice", () => {
  const node = pretendApp({ voices: [JAPANESE_VOICE] }).show(sound, { language: arabic });
  assert.match(node.textContent, /There is no Arabic voice on this device\. ?You can add one in the settings/);
  assert.equal(node.one(has("intro")).hidden, true, "nothing about a voice that is not there");
});

test("the content can grow: a second scene and a sixth letter show up without a change in the code", () => {
  const taxi = {
    id: "taxi", title: "The taxi", goal: "Get home.",
    lines: [
      { who: "you", both: { ar: "مرحبا", speak: "مَرْحَبَا", say: "MAR-{hh|hha}a-ba" }, means: "Hello." },
      { who: "them", both: { ar: "أهلا", speak: "أَهْلَا", say: "AH-la" }, means: "Hi." },
    ],
  };
  const seen = { id: "seen", letter: "س", name: "seen", short: "Like s", how: ["Say s."], mistake: "None.", word: { ar: "سلام", speak: "سَلَام", say: "sa-LAAM", means: "peace" } };
  const more = { ...arabic, scenes: [taxi], letters: [...arabic.letters, seen] };
  const app = pretendApp({ languages: [japanese, more] });

  const page = app.show(language, { language: more });
  assert.deepEqual(page.all(has("scene-panel")).map((one) => one.one(tag("h2")).textContent), ["The corner shop", "The taxi"]);
  assert.equal(page.all(has("tile")).length, 6);
  assert.ok(page.all(tag("a")).some((one) => one.getAttribute("href") === to.scene(more, taxi)));

  const route = readRoute("#/arabic/scene/taxi", app.languages);
  assert.equal(route.scene, taxi);
  const node = app.show(scene, route);
  node.one(says(T.scene.next)).click();
  assert.match(node.textContent, /You can now get home\./);
  assert.equal(app.show(letters, { language: more }).all(tag("article")).length, 6);
  assert.equal(readRoute("#/arabic/letters/seen", app.languages).letter, seen);
});

test("one big button on the page of a language: the scene, and after it the letters", () => {
  const app = pretendApp();
  const main = () => app.show(language, { language: arabic }).all(has("main")).map((one) => one.textContent);
  assert.deepEqual(main(), ["Start talking"]);
  const node = openScene(app, arabic);
  node.one(says(T.scene.next)).click();
  assert.deepEqual(main(), ["Go on at line 2 of 9"]);
  node.one(says(T.scene.all)).click();
  assert.deepEqual(main(), ["Learn the letters"]);
});
