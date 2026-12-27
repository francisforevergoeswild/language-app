// What happens with a line: how it is cut into beats, which version counts, what a voice gets to read.

import test from "node:test";
import assert from "node:assert/strict";
import arabic from "../js/content/arabic.js";
import japanese from "../js/content/japanese.js";
import { scenesOf, strangeIn, versionsOf } from "../js/languages.js";
import { hintOf, readSay, spokenOf, versionOf } from "../js/line.js";
import { shapesOf } from "../js/parts.js";
import { above, readRoute, to } from "../js/route.js";
import { createStore } from "../js/store.js";
import { FULL, PLAIN } from "./lessons.mjs";
import { memory } from "./page.mjs";

const LANGUAGES = [japanese, arabic, FULL, PLAIN];

test("a pronunciation is cut into words, beats and sounds, and capitals are loud", () => {
  assert.deepEqual(readSay("TFA{D|taa}-{d|taa}al, il"), [
    [
      { pieces: [{ letters: "TFA" }, { letters: "D", card: "taa" }], loud: true },
      { pieces: [{ letters: "d", card: "taa" }, { letters: "al," }], loud: false },
    ],
    [{ pieces: [{ letters: "il" }], loud: false }],
  ]);
});

test("who I talk to changes the lines I say, and nothing else", () => {
  const before = arabic.scene.lines.map((line) => versionOf(line, { say: "man", hear: "man" }));
  const after = arabic.scene.lines.map((line) => versionOf(line, { say: "woman", hear: "man" }));
  arabic.scene.lines.forEach((line, i) => {
    if (line.who === "you" && !line.both) assert.deepEqual([before[i], after[i]], [line.man, line.woman]);
    else assert.equal(after[i], before[i]);
  });
  assert.equal(before.filter((version, i) => version !== after[i]).length, 3);
});

test("how people talk to me changes the lines I hear, and nothing else", () => {
  const before = arabic.scene.lines.map((line) => versionOf(line, { say: "man", hear: "man" }));
  const after = arabic.scene.lines.map((line) => versionOf(line, { say: "man", hear: "woman" }));
  arabic.scene.lines.forEach((line, i) => {
    if (line.who === "them" && !line.both) assert.deepEqual([before[i], after[i]], [line.man, line.woman]);
    else assert.equal(after[i], before[i]);
  });
  assert.equal(before.filter((version, i) => version !== after[i]).length, 3);
});

test("the lines for when I am stuck follow who I talk to", () => {
  const slowly = arabic.stuck.find((line) => line.man);
  assert.equal(versionOf(slowly, { say: "woman", hear: "man" }), slowly.woman);
  assert.equal(versionOf(slowly, { say: "man", hear: "woman" }), slowly.man);
});

test("a voice reads the vowel marks in Arabic and the real writing in Japanese, but no digits", () => {
  const [first] = arabic.scene.lines;
  assert.equal(spokenOf(first.man), first.man.speak);
  const said = [...scenesOf(japanese).flatMap((scene) => scene.lines).flatMap((line) => [...versionsOf(line), ...(line.swaps ?? [])]), ...japanese.numbers.list];
  for (const version of said) assert.equal(spokenOf(version), version.speak ?? (/[0-9]/.test(version.jp) ? version.kana : version.jp));
  for (const version of said) assert.ok(!/[0-9]/.test(spokenOf(version)));
});

test("the four shapes of an Arabic letter are the letter and a joiner that has no width", () => {
  assert.deepEqual(shapesOf("ع").map(([, shape]) => shape), ["ع", "ع\u200d", "\u200dع\u200d", "\u200dع"]);
  assert.deepEqual(shapesOf("ة", ["alone", "end"]).map(([, shape]) => shape), ["ة", "\u200dة"]);
  assert.deepEqual(shapesOf("ء", []), []);
});

test("a hint is the first word, or the first beat of a single word, and never the whole line", () => {
  assert.equal(hintOf("BED-dee {a|qaf}n-NEE-net MY, law"), "BED-dee");
  assert.equal(hintOf("LA, bas HAYK."), "LA");
  assert.equal(hintOf("TFA{D|taa}-{d|taa}al"), "TFA{D|taa}");
  assert.equal(hintOf("LA."), "");
});

test("the app finds the sounds English does not have by itself: every card that is underlined somewhere", () => {
  assert.deepEqual([...strangeIn(FULL)].toSorted(), ["ain", "hha"], "one from a word that fits into a line, one from a number");
  assert.deepEqual([...strangeIn(PLAIN)], []);
});

test("every address leads to its screen, and an unknown one to the nearest that exists", () => {
  const { scene, letters: [letter], letterGroups: [group] } = FULL;
  const read = (address) => readRoute(address, LANGUAGES);
  assert.deepEqual(read(to.scene(FULL, scene)), { screen: "scene", language: FULL, scene });
  assert.deepEqual(read(to.practice(FULL, scene)), { screen: "practice", language: FULL, scene });
  assert.deepEqual(read(to.round(FULL)), { screen: "round", language: FULL });
  assert.deepEqual(read(to.numbers(FULL)), { screen: "numbers", language: FULL });
  assert.deepEqual(read(to.letters(FULL)), { screen: "letters", language: FULL });
  assert.deepEqual(read(to.letters(FULL, group)), { screen: "group", language: FULL, group, letter: undefined });
  assert.deepEqual(read(to.letters(FULL, letter)), { screen: "group", language: FULL, group, letter });
  assert.equal(read(to.sound(japanese)).screen, "sound");
  assert.equal(read("#/full/letters/nothing").screen, "letters");
  assert.deepEqual(read("#/full/practice/nowhere"), { screen: "language", language: FULL });
  assert.deepEqual(readRoute("#/arabic/scene/nowhere", LANGUAGES), { screen: "language", language: arabic });
  for (const address of ["", "#", "#/", "#/klingon", "#/%E0%A4%A"]) assert.deepEqual(readRoute(address, LANGUAGES), { screen: "home" }, address);
});

test("the addresses of the first version of the app still lead to the same things", () => {
  const read = (address) => readRoute(address, LANGUAGES);
  for (const id of ["ain", "hha", "kha", "qaf", "taa"]) assert.equal(read(`#/arabic/letters/${id}`).letter?.id, id);
  for (const id of ["a", "i", "u", "e", "o"]) assert.equal(read(`#/japanese/letters/${id}`).letter?.id, id);
  assert.equal(read("#/arabic/scene/corner-shop").screen, "scene");
  assert.equal(read("#/japanese/scene/convenience-store").screen, "scene");
});

test("a language without groups and numbers: all letters on one page, and no page of numbers", () => {
  const read = (address) => readRoute(address, LANGUAGES);
  const route = read("#/plain/letters/hha");
  assert.deepEqual([route.screen, route.group.letters, route.letter.id], ["group", PLAIN.letters, "hha"]);
  assert.equal(read("#/plain/letters").screen, "group");
  assert.equal(read("#/plain/numbers").screen, "language");
});

test("back from a page that was opened right away goes to the page above it", () => {
  const up = (address) => above(readRoute(address, LANGUAGES));
  assert.equal(up("#/full/letters/ain"), "#/full/letters");
  assert.equal(up("#/plain/letters/ain"), "#/plain");
  for (const page of ["letters", "practice/letters", "practice/shop", "scene/shop", "numbers", "sound"]) assert.equal(up(`#/full/${page}`), "#/full", page);
  assert.equal(up("#/full"), "#/");
  assert.equal(up("#/"), "#/");
});

test("the phone remembers, and starts with a man for both people", () => {
  const kept = memory();
  const store = createStore(() => kept);
  assert.deepEqual(store.state.people, { say: "man", hear: "man" });
  store.remember("people", { hear: "woman" });
  store.remember("places", { "arabic/corner-shop": { open: 4, picks: {} } });
  const later = createStore(() => kept);
  assert.deepEqual(later.state.people, { say: "man", hear: "woman" });
  assert.equal(later.placeIn("arabic/corner-shop", 9).open, 4);
  assert.equal(later.placeIn("arabic/corner-shop", 3).open, 3, "a scene that got shorter");
});

test("what the first version of the app remembered still counts", () => {
  const old = JSON.stringify({
    people: { say: "woman", hear: "man" }, sound: { arabic: true }, voices: { japanese: "kyoko" },
    places: { "arabic/corner-shop": { open: 9, picks: {} }, "japanese/convenience-store": { open: 5, picks: { 4: 1 } } },
    finished: { "arabic/corner-shop": true }, seenHowTo: { arabic: true },
  });
  const kept = memory({ "language-app": old });
  const store = createStore(() => kept);
  for (const [group, value] of Object.entries(JSON.parse(old))) assert.deepEqual(store.state[group], value, group);
  assert.deepEqual([store.state.practiced, store.state.letters, store.state.alphabet], [{}, {}, {}]);
  store.remember("practiced", { "arabic/corner-shop": true });
  assert.deepEqual(JSON.parse(kept.getItem("language-app")).places, JSON.parse(old).places);
});

test("the app works when the memory is blocked, full or broken", () => {
  const blocked = [
    () => { throw new Error("not allowed"); },
    () => null,
    () => ({ getItem: () => null, setItem() { throw new Error("full"); } }),
  ];
  for (const open of blocked) {
    const store = createStore(open);
    store.remember("people", { say: "woman" });
    assert.equal(store.state.people.say, "woman");
  }
  for (const text of ["not json", "null", "[]", "7", '{"people":{"say":"robot"},"places":"x","sound":null}', '{"places":{"a/b":7}}', '{"letters":{"a/letter":{"x":3,"y":[]}}}', '{"letters":{"a/letter":"x"}}']) {
    const store = createStore(() => memory({ "language-app": text }));
    assert.deepEqual(store.state.people, { say: "man", hear: "man" }, text);
    assert.deepEqual(store.placeIn("a/b", 9), { open: 1, picks: {} }, text);
    assert.deepEqual(store.lettersIn("a/letter"), {}, text);
  }
});
