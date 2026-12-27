// The screens, built on a pretend page: what is on them, and that new content shows up by itself.

import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import arabic from "../js/content/arabic.js";
import japanese from "../js/content/japanese.js";
import { group } from "../js/screens/group.js";
import { home } from "../js/screens/home.js";
import { language } from "../js/screens/language.js";
import { letters } from "../js/screens/letters.js";
import { numbers } from "../js/screens/numbers.js";
import { scene } from "../js/screens/scene.js";
import { sound } from "../js/screens/sound.js";
import { closeSheets, openCard, openStuck } from "../js/sheets.js";
import { readRoute, to } from "../js/route.js";
import { T } from "../js/texts.js";
import { glideBy, sentence } from "../js/ui.js";
import { FULL, PLAIN } from "./lessons.mjs";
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
  const { name, short, how } = app.opened[0];
  const order = [name, short, how[0]].map((part) => card.textContent.indexOf(part));
  assert.ok(order[0] >= 0 && order[1] > order[0] && order[2] > order[1], `${order}`);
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

// ---------------------------------------------------------------- the letters

const openGroup = (one, id) => {
  const route = readRoute(`#/${one.id}/letters${id ? `/${id}` : ""}`, [one]);
  return pretendApp({ languages: [one] }).show(group, route);
};
const cardsIn = (node) => node.all(tag("article"));

test("a letter shows its shapes in Arabic and its twin in Japanese", () => {
  const [ain] = cardsIn(openGroup(arabic, "ain"));
  assert.deepEqual(ain.one(has("shapes")).all(tag("dd")).map((one) => one.textContent), ["ع", "ع\u200d", "\u200dع\u200d", "\u200dع"]);
  assert.ok(ain.all(has("writing")).every((one) => one.getAttribute("lang") === "ar" && one.getAttribute("dir") === "rtl"));
  const [a] = cardsIn(openGroup(japanese, "a"));
  assert.equal(a.one(has("twin")).textContent, "アThe same sound in the other alphabet, used for foreign words");
  assert.equal(a.one(has("shapes")), undefined);
});

test("a letter that never joins the others shows only the shapes it has, or none", () => {
  const [ain, , tie, stop] = cardsIn(openGroup(FULL, "throat"));
  assert.match(ain.one(has("shapes")).textContent, /It is open on one side\./, "how it looks stands next to the shapes");
  assert.deepEqual(tie.one(has("shapes")).all(tag("dt")).map((one) => one.textContent), ["Alone", "At the end"]);
  assert.equal(stop.one(has("shapes")), undefined);
});

test("all letters stand in their groups, and the sounds English does not have are marked in words too", () => {
  const node = pretendApp().show(letters, { language: FULL });
  assert.deepEqual(node.all(has("letter-group")).map((one) => one.one(tag("h2")).textContent), ["From the throat", "The easy ones"]);
  const tiles = node.all(has("tile"));
  assert.equal(tiles.length, FULL.letters.length);
  assert.deepEqual(tiles.filter((one) => one.one(has("strange"))).map((one) => one.getAttribute("href")), ["#/full/letters/ain", "#/full/letters/hha"]);
  assert.match(tiles[0].textContent, /ain, not in English$/);
  assert.ok(node.textContent.includes(T.letters.legend));
});

test("a group says once how to make its sound, a letter only says what is different", () => {
  const node = openGroup(FULL, "throat");
  assert.match(node.one(has("making")).textContent, /How to make it.*Group step\..*The common mistake.*Group mistake\./);
  const [ain, hha] = cardsIn(node);
  assert.match(ain.textContent, /Do this\..*Do not do that\./);
  assert.ok(!/How to make it|The common mistake/.test(hha.textContent), "no empty headings");
  assert.equal(node.one(has("onward")).one(has("main")).textContent, "Next: The easy ones");
  const last = openGroup(FULL, "easy");
  assert.equal(last.one(has("onward")).one(has("main")).getAttribute("href"), "#/full/practice/letters");
  assert.ok(!last.one(has("making")).textContent.includes("The common mistake"));
});

test("a letter with little to say gets a small card, with its twin next to it, and one without a word is fine", () => {
  const node = openGroup(japanese, "small");
  const cards = cardsIn(node);
  assert.equal(cards.length, 33);
  assert.ok(cards.every((one) => one.classList.contains("small")));
  assert.equal(cards[0].one(has("second")).textContent, "キャ");
  assert.ok(cards.some((one) => !one.one(has("say"))));
  assert.ok(cardsIn(openGroup(japanese, "vowels")).every((one) => !one.classList.contains("small")));
});

test("the card of an underlined letter has the steps of its group when it has none", () => {
  const app = pretendApp();
  openCard(app, FULL, FULL.letters[1]);
  assert.match(document.body.one(tag("dialog")).textContent, /Group step\..*Group mistake\./);
});

test("a language without groups has all its letters on one page", () => {
  const node = openGroup(PLAIN);
  assert.equal(node.one(tag("h1")).textContent, "The letters");
  assert.equal(cardsIn(node).length, 2);
  assert.equal(node.one(has("onward")).one(has("main")).getAttribute("href"), "#/plain/practice/letters");
});

// ---------------------------------------------------------------- words that fit in, and numbers

test("other words that fit into a line stand under it, each with its meaning and its writing", () => {
  const node = openScene(pretendApp(), FULL);
  node.one(says(T.scene.all)).click();
  const [first, second] = linesOn(node);
  assert.equal(first.one(has("swaps")), undefined);
  const list = second.one(has("swaps"));
  assert.equal(list.one(tag("summary")).textContent, T.scene.swaps);
  assert.deepEqual(list.all(tag("li")).map((one) => one.textContent), ["AH-wehcoffeeقهوة", "shyteaشاي"]);
  assert.equal(list.getAttribute("open"), null);
});

test("the list of other words stays open when the line is drawn again", () => {
  const app = pretendApp();
  const node = openScene(app, FULL);
  node.one(says(T.scene.all)).click();
  const list = () => linesOn(node)[1].one(has("swaps"));
  const before = list();
  before.open = true;
  before.fire("toggle");
  app.setPeople("say", "woman");
  assert.notEqual(list(), before);
  assert.equal(list().getAttribute("open"), "");
  list().open = false;
  list().fire("toggle");
});

test("the numbers: the figure, the sign, how to say it, and Listen when there is a voice", () => {
  const app = pretendApp({ voices: [ARABIC_VOICE] });
  const node = app.show(numbers, { language: FULL });
  const rows = node.one(has("numbers"));
  assert.deepEqual(rows.children.map((one) => one.textContent), ["1١WAA-hhadواحد", "20٢٠ish-REENعشرين"]);
  assert.match(node.textContent, /Good to knowPrices are rounded\./);
  assert.equal(rows.all(has("listen")).length, 0);
  app.sound.turn(FULL, true);
  assert.deepEqual(rows.all(has("listen")).map((one) => one.getAttribute("aria-label")), ["Listen: 1", "Listen: 20"]);
  const { textContent } = pretendApp().show(numbers, { language: japanese }).one(has("numbers")).children[1];
  assert.equal(textContent, "1一ee-cheeいち", "the sign is not written twice");
});

// ---------------------------------------------------------------- the sound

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

// ---------------------------------------------------------------- the page of a language

const hrefs = (node) => node.all(tag("a")).map((one) => one.getAttribute("href"));
const mains = (node) => node.all(has("main")).map((one) => [one.textContent, one.getAttribute("href")]);

test("the content can grow: a new conversation and a new letter show up without a change in the code", () => {
  const taxi = {
    id: "taxi-two", title: "Another taxi", goal: "Get home.",
    lines: [
      { who: "you", both: { ar: "مرحبا", speak: "مَرْحَبَا", say: "MAR-{hh|hha}a-ba" }, means: "Hello." },
      { who: "them", both: { ar: "أهلا", speak: "أَهْلَا", say: "AH-la" }, means: "Hi." },
    ],
  };
  const fresh = { id: "fresh", letter: "س", name: "fresh", short: "Like s", how: ["Say s."], mistake: "None.", word: { ar: "سلام", speak: "سَلَام", say: "sa-LAAM", means: "peace" } };
  const own = { id: "own-group", title: "New ones", why: "They are new.", letters: [fresh] };
  const more = { ...arabic, scenes: [...(arabic.scenes ?? []), taxi], letterGroups: [...arabic.letterGroups, own], letters: [...arabic.letters, fresh] };
  const app = pretendApp({ languages: [japanese, more] });

  const page = app.show(language, { language: more });
  assert.ok(page.textContent.includes("Another taxi"));
  assert.ok(hrefs(page).includes(to.scene(more, taxi)));
  assert.equal(page.all(has("group-tile")).length, more.letterGroups.length);

  const route = readRoute("#/arabic/scene/taxi-two", app.languages);
  assert.equal(route.scene, taxi);
  const node = app.show(scene, route);
  node.one(says(T.scene.next)).click();
  assert.match(node.textContent, /You can now get home\./);
  const found = readRoute("#/arabic/letters/fresh", app.languages);
  assert.deepEqual([found.group, found.letter], [own, fresh]);
  assert.equal(cardsIn(app.show(group, found)).length, 1);
});

test("one filled button on the page of a language, and it is always the next thing to do", () => {
  const app = pretendApp();
  const main = () => mains(app.show(language, { language: FULL }));
  assert.deepEqual(main(), [["Start talking", "#/full/scene/shop"]]);
  const node = openScene(app, FULL);
  node.one(says(T.scene.next)).click();
  assert.deepEqual(main(), [["Go on at line 2 of 4", "#/full/scene/shop"]]);
  node.one(says(T.scene.all)).click();
  assert.deepEqual(main(), [["Start talking", "#/full/scene/taxi"]]);
  app.store.remember("finished", { "full/taxi": true, "full/friends": true });
  assert.deepEqual(main(), [["Say it yourself", "#/full/practice/shop"]]);
  app.store.remember("practiced", { "full/shop": true, "full/taxi": true, "full/friends": true });
  assert.equal(main().length, 1);
  assert.equal(main()[0][1], "#/full/practice/letters");
});

test("every conversation is there, can be opened, and says where the learner is", () => {
  const app = pretendApp();
  app.store.remember("finished", { "full/shop": true });
  app.store.remember("places", { "full/shop": { open: 4, picks: {} }, "full/friends": { open: 1, picks: {} } });
  const page = app.show(language, { language: FULL });
  assert.equal(page.one(has("scene-panel")).one(tag("h2")).textContent, "The taxi");
  const rows = page.all(has("scene-row"));
  assert.deepEqual(rows.map((one) => one.one(has("scene-go")).one(tag("span")).textContent), ["The shopDone", "FriendsNot started yet"]);
  assert.deepEqual(hrefs(rows[0]), ["#/full/scene/shop", "#/full/scene/shop", "#/full/practice/shop"]);
  assert.deepEqual(rows[0].all(has("button")).map((one) => one.textContent), ["Again", "Say it yourself"]);
  assert.deepEqual(rows[1].all(has("button")), []);
  rows[0].one(says("Again")).click();
  assert.equal(app.store.placeIn("full/shop", 4).open, 1, "Again starts at the first line");
  app.store.remember("places", { "full/friends": { open: 2, picks: {} }, "full/taxi": { open: 2, picks: {} } });
  app.store.remember("practiced", { "full/shop": true });
  assert.match(app.show(language, { language: FULL }).one(has("scenes")).textContent, /The shopDone, and said out loud.*FriendsLine 2 of 2/s);
});

test("the row for practice leads to a conversation that was read and not said yet", () => {
  const app = pretendApp();
  const row = () => app.show(language, { language: FULL }).all(has("row")).find((one) => one.textContent.startsWith(T.practice.row)).getAttribute("href");
  assert.equal(row(), "#/full/practice/shop");
  app.store.remember("finished", { "full/shop": true, "full/taxi": true });
  app.store.remember("practiced", { "full/shop": true });
  assert.equal(row(), "#/full/practice/taxi");
});

test("the end of a conversation: say it yourself, then the next one, then again", () => {
  const node = openScene(pretendApp(), FULL);
  node.one(says(T.scene.all)).click();
  const buttons = node.one(has("finish")).all(has("button"));
  assert.deepEqual(buttons.map((one) => one.textContent), ["Say it yourself", "Next conversation", "Again"]);
  assert.deepEqual(buttons.map((one) => one.getAttribute("href")), ["#/full/practice/shop", "#/full/scene/taxi", null]);
  assert.ok(buttons[0].classList.contains("main"));
});

test("a language without the new parts of a lesson simply does not show them", () => {
  const app = pretendApp();
  const page = app.show(language, { language: PLAIN });
  assert.equal(page.one(has("scenes")), undefined);
  assert.equal(page.all(has("tile")).length, 2);
  assert.ok(!hrefs(page).some((address) => address.includes("numbers")));
  const node = openScene(app, PLAIN);
  node.one(says(T.scene.all)).click();
  assert.equal(node.one(has("swaps")), undefined);
  assert.deepEqual(node.one(has("finish")).all(has("button")).map((one) => one.textContent), ["Say it yourself", "Practice the letters", "Again"]);
});

test("an answer that was picked before the lessons changed does not count for another line", () => {
  const kept = memory({ "language-app": JSON.stringify({ places: { "full/shop": { open: 4, picks: { 2: 7, 1: 1 } } } }) });
  const node = openScene(pretendApp({ kept }), FULL);
  assert.ok(node.all(has("answer")).every((one) => !one.classList.contains("picked") && !one.classList.contains("other")));
});

test("words of another language that stand next to each other stay in one piece inside an English sentence", () => {
  const pieces = sentence(arabic, "The answer is الله معك, then يلا.");
  assert.deepEqual(pieces.map((one) => (typeof one === "string" ? one : [one.textContent])), ["The answer is ", ["الله معك"], ", then ", ["يلا"], "."]);
});

test("the whole Japanese R row is underlined, not only the letter that has the card", () => {
  const node = pretendApp().show(letters, { language: japanese });
  const marked = node.all(has("tile")).filter((one) => one.one(has("strange"))).map((one) => one.getAttribute("href").split("/").pop());
  for (const id of ["ra", "ri", "ru", "re", "ro", "ryo"]) assert.ok(marked.includes(id), id);
  assert.ok(!marked.includes("ka"));
});
