// The lessons themselves: written with plain English letters, and complete.

import test from "node:test";
import assert from "node:assert/strict";
import { cardOf, groupOf, groupsOf, LANGUAGES, linesOf, makingOf, saidIn, scenesOf, versionsOf } from "../js/languages.js";
import { readSay, writingOf } from "../js/line.js";

const bare = (say) => say.replace(/\{([^|{}]+)\|[a-z]+\}/g, "$1");
const short = (thing) => JSON.stringify(thing).slice(0, 90);

// Every thing with a pronunciation, wherever it stands: lines, swaps, words, numbers. A letter stands in the
// list and in its group, so everything counts once.
function everythingSaid(thing, found = new Set()) {
  if (thing === null || typeof thing !== "object") return found;
  if (typeof thing.say === "string") found.add(thing);
  Object.values(thing).forEach((part) => everythingSaid(part, found));
  return found;
}

for (const language of LANGUAGES) {
  const all = [...everythingSaid(language)];

  test(`${language.name}: every pronunciation is plain English letters, no digits, no accents, no signs`, () => {
    assert.ok(all.length >= 18, `${all.length} pronunciations`);
    for (const { say } of all) assert.match(bare(say), /^[A-Za-z]+(?:[-, .?]+[A-Za-z]+)*[.?]?$/, say);
    for (const card of [...language.letters, ...language.sounds]) assert.match(card.name, /^[A-Za-z ]+$/, card.name);
    for (const line of language.howToRead) assert.match(line, /^[A-Za-z .,]+$/, line);
  });

  test(`${language.name}: the app knows everything with a pronunciation`, () => {
    assert.equal(new Set(saidIn(language)).size, all.length);
  });

  test(`${language.name}: what the learner sees keeps those rules after the marks are read`, () => {
    for (const { say } of all) {
      const letters = readSay(say).map((word) => word.map((beat) => beat.pieces.map((piece) => piece.letters).join("")).join("-")).join(" ");
      assert.equal(letters, bare(say));
      assert.ok(!/[{}|]/.test(letters), letters);
    }
  });

  test(`${language.name}: every pronunciation has its real writing, and what a voice needs`, () => {
    for (const version of all) {
      assert.ok(writingOf(version), short(version));
      if (language.lang === "ja") assert.ok(version.kana && version.romaji, short(version));
      if (language.lang === "ar") assert.ok(version.speak, short(version));
    }
  });

  test(`${language.name}: every underlined sound has a card that explains it`, () => {
    let marked = 0;
    for (const { say } of all) {
      for (const { card } of readSay(say).flat().flatMap((beat) => beat.pieces)) {
        if (!card) continue;
        marked += 1;
        const found = cardOf(language, card);
        assert.ok(found, `no card for ${card} in ${say}`);
        const { how, mistake } = makingOf(language, found);
        assert.ok(found.name && found.short && found.letter && mistake && how?.length > 0, `the card ${card} is not complete`);
      }
    }
    assert.ok(marked > 5);
  });

  test(`${language.name}: every line has a meaning and the versions it needs`, () => {
    for (const line of linesOf(language)) {
      if (line.choices) {
        assert.equal(line.who, "you", `only the learner picks an answer: ${short(line)}`);
        assert.ok(line.choices.length >= 2, short(line));
        for (const choice of line.choices) assert.ok(choice.label && choice.means, short(line));
      } else {
        assert.ok(line.means, `no meaning: ${short(line)}`);
        assert.ok(line.both ? !line.man && !line.woman : line.man && line.woman, `both, or a man and a woman: ${short(line)}`);
      }
      assert.ok(versionsOf(line).every((version) => version.say), short(line));
      for (const swap of line.swaps ?? []) assert.ok(swap.say && swap.means, `a word that fits in needs a meaning: ${short(swap)}`);
    }
    for (const scene of scenesOf(language)) {
      assert.ok(scene.title && /^[A-Z][a-z]+ /.test(scene.goal), "the goal is a sentence that starts with a verb");
      assert.match(scene.id, /^[a-z-]+$/);
      assert.notEqual(scene.id, "letters", "this address belongs to the practice of the letters");
      for (const line of scene.lines) assert.ok(["you", "them"].includes(line.who));
      assert.ok(scene.lines.some((line) => line.who === "you"), "nothing to say in the practice");
    }
    const ids = scenesOf(language).map((scene) => scene.id);
    assert.equal(new Set(ids).size, ids.length, "two conversations with the same id");
  });

  test(`${language.name}: every letter stands in one group, and somebody says how to make it`, () => {
    const groups = groupsOf(language);
    const grouped = groups.flatMap((group) => group.letters);
    if (groups.length) assert.deepEqual(grouped, language.letters);
    for (const letter of language.letters) {
      assert.ok(letter.letter && letter.name, short(letter));
      assert.ok(makingOf(language, letter).how?.length > 0, `how to make ${letter.id}?`);
      for (const place of letter.shapes ?? []) assert.ok(["alone", "start", "middle", "end"].includes(place), `${letter.id}: ${place}`);
      if (groups.length) assert.ok(groupOf(language, letter));
    }
    for (const group of groups) assert.ok(group.title && group.why && group.letters.length > 0, group.id);
    // Groups, letters and sounds share their addresses and their cards.
    const ids = [...groups, ...language.letters, ...language.sounds].map((one) => one.id);
    assert.equal(new Set(ids).size, ids.length, "two of them with the same id");
    for (const id of ids) assert.match(id, /^[a-z-]+$/);
    for (const alphabet of language.alphabets ?? []) {
      assert.ok(alphabet.name && language.letters.every((letter) => letter[alphabet.id]), `a letter without its ${alphabet.id}`);
    }
  });

  test(`${language.name}: every number has its figure and its sign`, () => {
    const { title, why, list, tips } = language.numbers ?? { title: "none", why: "none", list: [], tips: [] };
    assert.ok(title && why);
    for (const number of list) {
      assert.match(number.n, /^[0-9]+$/, short(number));
      assert.ok(number.sign, short(number));
    }
    for (const tip of tips) assert.ok(tip.length > 10);
  });
}

test("the vowel marks of Arabic are for the voice only, never on the screen", () => {
  const arabic = LANGUAGES.find((language) => language.lang === "ar");
  for (const { ar } of everythingSaid(arabic)) assert.ok(!/[\u064b-\u0652\u0670]/.test(ar), ar);
});
