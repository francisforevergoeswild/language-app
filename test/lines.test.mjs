// What happens with a line: how it is cut into beats, which version counts, what a voice gets to read.

import test from "node:test";
import assert from "node:assert/strict";
import arabic from "../js/content/arabic.js";
import japanese from "../js/content/japanese.js";
import { readSay, spokenOf, versionOf } from "../js/line.js";
import { shapesOf } from "../js/parts.js";
import { readRoute, to } from "../js/route.js";
import { createStore } from "../js/store.js";
import { memory } from "./page.mjs";

const LANGUAGES = [japanese, arabic];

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
  const said = japanese.scene.lines.flatMap((line) => [line.both, ...(line.choices ?? [])]).filter(Boolean);
  for (const version of said) assert.equal(spokenOf(version), /[0-9]/.test(version.jp) ? version.kana : version.jp);
  for (const version of said) assert.ok(!/[0-9]/.test(spokenOf(version)));
});

test("the four shapes of an Arabic letter are the letter and a joiner that has no width", () => {
  assert.deepEqual(shapesOf("ع").map(([, shape]) => shape), ["ع", "ع\u200d", "\u200dع\u200d", "\u200dع"]);
});

test("every address leads to its screen, and an unknown one to the nearest that exists", () => {
  const { scene, letters: [letter] } = arabic;
  assert.deepEqual(readRoute(to.scene(arabic, scene), LANGUAGES), { screen: "scene", language: arabic, scene });
  assert.deepEqual(readRoute(to.letters(arabic, letter), LANGUAGES), { screen: "letters", language: arabic, letter });
  assert.equal(readRoute(to.sound(japanese), LANGUAGES).screen, "sound");
  assert.deepEqual(readRoute("#/arabic/scene/nowhere", LANGUAGES), { screen: "language", language: arabic });
  for (const address of ["", "#", "#/", "#/klingon", "#/%E0%A4%A"]) assert.deepEqual(readRoute(address, LANGUAGES), { screen: "home" }, address);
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
  for (const text of ["not json", "null", "[]", "7", '{"people":{"say":"robot"},"places":"x","sound":null}', '{"places":{"a/b":7}}']) {
    const store = createStore(() => memory({ "language-app": text }));
    assert.deepEqual(store.state.people, { say: "man", hear: "man" }, text);
    assert.deepEqual(store.placeIn("a/b", 9), { open: 1, picks: {} }, text);
  }
});
