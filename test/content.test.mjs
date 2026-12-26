// The lessons themselves: written with plain English letters, and complete.

import test from "node:test";
import assert from "node:assert/strict";
import { cardOf, LANGUAGES, scenesOf } from "../js/languages.js";
import { readSay, writingOf } from "../js/line.js";

const bare = (say) => say.replace(/\{([^|{}]+)\|[a-z]+\}/g, "$1");
const versionsOf = (line) => [line.both, line.man, line.woman, ...(line.choices ?? [])].filter(Boolean);
const linesOf = (language) => [...scenesOf(language).flatMap((scene) => scene.lines), ...language.stuck];
const saysOf = (language) => [
  ...linesOf(language).flatMap(versionsOf).map((version) => version.say),
  ...language.letters.filter((letter) => letter.word).map((letter) => letter.word.say),
];

for (const language of LANGUAGES) {
  test(`${language.name}: every pronunciation is plain English letters, no digits, no accents, no signs`, () => {
    const says = saysOf(language);
    assert.ok(says.length >= 18, `${says.length} pronunciations`);
    for (const say of says) assert.match(bare(say), /^[A-Za-z]+(?:[-, .?]+[A-Za-z]+)*[.?]?$/, say);
    for (const card of [...language.letters, ...language.sounds]) assert.match(card.name, /^[A-Za-z ]+$/, card.name);
    for (const line of language.howToRead) assert.match(line, /^[A-Za-z .,]+$/, line);
  });

  test(`${language.name}: what the learner sees keeps those rules after the marks are read`, () => {
    for (const say of saysOf(language)) {
      const letters = readSay(say).map((word) => word.map((beat) => beat.pieces.map((piece) => piece.letters).join("")).join("-")).join(" ");
      assert.equal(letters, bare(say));
      assert.ok(!/[{}|]/.test(letters), letters);
    }
  });

  test(`${language.name}: every underlined sound has a card that explains it`, () => {
    let marked = 0;
    for (const say of saysOf(language)) {
      for (const { card } of readSay(say).flat().flatMap((beat) => beat.pieces)) {
        if (!card) continue;
        marked += 1;
        const found = cardOf(language, card);
        assert.ok(found, `no card for ${card} in ${say}`);
        assert.ok(found.name && found.short && found.letter && found.mistake && found.how.length > 0, card);
      }
    }
    assert.ok(marked > 5);
    const ids = [...language.letters, ...language.sounds].map((card) => card.id);
    assert.equal(new Set(ids).size, ids.length, "two cards with the same id");
  });

  test(`${language.name}: every line has a meaning and the versions it needs`, () => {
    for (const line of linesOf(language)) {
      const name = JSON.stringify(line).slice(0, 80);
      if (line.choices) {
        assert.ok(line.choices.length >= 2, name);
        for (const choice of line.choices) assert.ok(choice.label && choice.means, name);
      } else {
        assert.ok(line.means, `no meaning: ${name}`);
        assert.ok(line.both ? !line.man && !line.woman : line.man && line.woman, `both, or a man and a woman: ${name}`);
      }
      for (const version of versionsOf(line)) {
        assert.ok(version.say && writingOf(version), name);
        if (language.lang === "ja") assert.ok(version.kana && version.romaji, name);
        if (language.lang === "ar") assert.ok(version.speak, name);
      }
    }
    for (const scene of scenesOf(language)) {
      assert.ok(scene.title && /^[A-Z][a-z]+ /.test(scene.goal), "the goal is a sentence that starts with a verb");
      for (const line of scene.lines) assert.ok(["you", "them"].includes(line.who));
    }
  });
}

test("the vowel marks of Arabic are for the voice only, never on the screen", () => {
  const arabic = LANGUAGES.find((language) => language.lang === "ar");
  const written = [...linesOf(arabic).flatMap(versionsOf), ...arabic.letters.map((letter) => letter.word)].map((version) => version.ar);
  for (const text of written) assert.ok(!/[\u064b-\u0652\u0670]/.test(text), text);
});
