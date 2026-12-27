// Where the learner is, and what comes next. Nothing in here is ever locked: these are only suggestions.

import { scenesOf } from "./languages.js";

// ---------------------------------------------------------------- the conversations

export const keyOf = (language, scene) => `${language.id}/${scene.id}`;

export function standOf(store, language, scene) {
  const key = keyOf(language, scene);
  const all = scene.lines.length;
  const { open } = store.placeIn(key, all);
  const read = Boolean(store.state.finished[key]);
  return {
    all, open, read, // read: seen to the end once, maybe long ago
    halfWay: open > 1 && !(read && open === all),
    said: Boolean(store.state.practiced[key]),
  };
}

// The one thing the page of a language suggests: a conversation that is half way, then the next new one,
// then saying one yourself. After all of them, nothing.
export function nextStep(store, language) {
  const scenes = scenesOf(language).map((scene) => ({ scene, ...standOf(store, language, scene) }));
  const toRead = scenes.find((one) => one.halfWay && !one.read) ?? scenes.find((one) => !one.read);
  if (toRead) return { scene: toRead.scene, say: false };
  const toSay = scenes.find((one) => !one.said);
  return toSay ? { scene: toSay.scene, say: true } : null;
}

// The conversation after this one, and after the last one the first again. "fits" decides which ones count.
export function sceneAfter(language, scene, fits) {
  const scenes = scenesOf(language);
  const at = scenes.findIndex((one) => one.id === scene.id);
  return [...scenes.slice(at + 1), ...scenes.slice(0, at)].find(fits) ?? null;
}

// ---------------------------------------------------------------- a round of letters

const ROUND = 8;
const LATER = 3; // so many other letters come before a "Not yet" is asked again

// Which letters a round asks. First the ones that were "Not yet" last time, then the ones that are new, in the
// order of the lessons, then the ones that were seen longest ago. "kept" holds { at, again } per letter: when
// it was seen, and whether it was "Not yet".
export function roundOf(letters, kept, size = ROUND) {
  const turn = (letter) => (kept[letter.id]?.again ? 0 : kept[letter.id] ? 2 : 1);
  const seen = (letter) => (turn(letter) === 2 ? Number(kept[letter.id].at) || 0 : 0);
  return [...letters].sort((a, b) => turn(a) - turn(b) || seen(a) - seen(b)).slice(0, size);
}

// "Not yet": the letter comes back in the same round, a few letters later.
export const askLater = (queue, letter) => [...queue.slice(0, LATER), letter, ...queue.slice(LATER)];
