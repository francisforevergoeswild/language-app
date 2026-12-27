// Where the learner is and what comes next, and which letters a round asks.

import test from "node:test";
import assert from "node:assert/strict";
import { askLater, keyOf, nextStep, roundOf, sceneAfter, standOf } from "../js/progress.js";
import { createStore } from "../js/store.js";
import { FULL } from "./lessons.mjs";
import { memory } from "./page.mjs";

const [shop, taxi, friends] = [FULL.scene, ...FULL.scenes];
const start = (kept = memory()) => createStore(() => kept);
const read = (store, scene, open = scene.lines.length) => {
  store.remember("places", { [keyOf(FULL, scene)]: { open, picks: {} } });
  if (open === scene.lines.length) store.remember("finished", { [keyOf(FULL, scene)]: true });
};
const say = (store, scene) => store.remember("practiced", { [keyOf(FULL, scene)]: true });

test("the next thing: what is half way, then what is new, then saying it, and then nothing", () => {
  const store = start();
  const next = () => nextStep(store, FULL) && [nextStep(store, FULL).scene.id, nextStep(store, FULL).say];
  assert.deepEqual(next(), ["shop", false]);
  read(store, taxi, 2);
  assert.deepEqual(next(), ["taxi", false], "a conversation in the middle goes first");
  read(store, taxi);
  assert.deepEqual(next(), ["shop", false]);
  read(store, shop);
  read(store, friends);
  assert.deepEqual(next(), ["shop", true]);
  say(store, shop);
  assert.deepEqual(next(), ["taxi", true]);
  say(store, taxi);
  say(store, friends);
  assert.equal(next(), null);
});

test("a conversation that is read again is half way and still read", () => {
  const store = start();
  assert.deepEqual(standOf(store, FULL, taxi), { all: 3, open: 1, read: false, halfWay: false, said: false });
  read(store, taxi);
  assert.deepEqual(standOf(store, FULL, taxi), { all: 3, open: 3, read: true, halfWay: false, said: false });
  read(store, taxi, 2);
  assert.deepEqual(standOf(store, FULL, taxi), { all: 3, open: 2, read: true, halfWay: true, said: false });
  assert.equal(nextStep(store, FULL).scene, shop, "it does not push itself in front of a new one");
});

test("the conversation after this one starts again at the first, and is never the same one", () => {
  const ids = (scene, fits = () => true) => sceneAfter(FULL, scene, fits)?.id ?? null;
  assert.deepEqual([ids(shop), ids(taxi), ids(friends)], ["taxi", "friends", "shop"]);
  assert.equal(ids(friends, (scene) => scene === taxi), "taxi");
  assert.equal(ids(taxi, (scene) => scene === taxi), null);
});

const letters = "abcdefghijkl".split("").map((id) => ({ id }));
const ids = (list) => list.map((one) => one.id).join("");

test("a round: first what was not yet known, then new letters in order, then the ones seen longest ago", () => {
  assert.equal(ids(roundOf(letters, {})), "abcdefgh");
  assert.equal(ids(roundOf(letters, { a: { at: 5 }, b: { at: 3 }, c: { at: 9, again: true } })), "cdefghij");
  const allSeen = Object.fromEntries(letters.map(({ id }, i) => [id, { at: 100 - i, again: id === "f" }]));
  assert.equal(ids(roundOf(letters, allSeen)), "flkjihge");
  assert.equal(ids(roundOf(letters.slice(0, 3), {})), "abc", "a language with only a few letters");
  assert.equal(ids(letters), "abcdefghijkl", "the lessons keep their order");
});

test("a round works with a memory that makes no sense", () => {
  assert.equal(ids(roundOf(letters, { a: { at: "yesterday" }, zz: { at: 1 } }, 12)), "bcdefghijkla");
});

test("a letter that was not known comes back a few letters later, or at the end", () => {
  const [a, b, c, d, e] = letters;
  assert.equal(ids(askLater([b, c, d, e], a)), "bcdae");
  assert.equal(ids(askLater([b], a)), "ba");
  assert.equal(ids(askLater([], a)), "a");
});
