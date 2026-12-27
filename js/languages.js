// Which languages there are, and how the rest of the app finds its way in their content.

import arabic from "./content/arabic.js";
import japanese from "./content/japanese.js";
import { readSay } from "./line.js";

export const LANGUAGES = [japanese, arabic];

// The first scene is "scene". Every further one goes into the list "scenes".
export const scenesOf = (language) => [language.scene, ...(language.scenes ?? [])].filter(Boolean);

export const linesOf = (language) => [...scenesOf(language).flatMap((scene) => scene.lines), ...language.stuck];
export const versionsOf = (line) => [line.both, line.man, line.woman, ...(line.choices ?? [])].filter(Boolean);

// Everything with a pronunciation: the lines, what fits into them, the example words, the numbers.
export const saidIn = (language) => [
  ...linesOf(language).flatMap((line) => [...versionsOf(line), ...(line.swaps ?? [])]),
  ...language.letters.map((letter) => letter.word),
  ...(language.numbers?.list ?? []),
].filter(Boolean);

// A letter or a sound has one card, and underlined letters point to it by its id.
export const cardsOf = (language) => [...language.letters, ...(language.sounds ?? [])];
export const cardOf = (language, id) => cardsOf(language).find((card) => card.id === id);

// The letters come in groups. Without any, all letters of the language are one group.
export const groupsOf = (language) => language.letterGroups ?? [];
export const allLetters = (language) => ({ title: language.lettersTitle, why: language.lettersWhy, letters: language.letters });
export const groupOf = (language, card) => groupsOf(language).find((group) => group.letters.some((letter) => letter.id === card.id));

// How to make a sound, and the mistake people make. A letter without its own has the one of its group.
export function makingOf(language, card) {
  const group = groupOf(language, card);
  return { how: card.how ?? group?.how, mistake: card.mistake ?? group?.mistake };
}

// The ids of the sounds English does not have: every card that is underlined somewhere, and every letter that
// says so itself, because it shares the sound of another card, like the rest of the Japanese R row.
export const strangeIn = (language) => new Set([
  ...saidIn(language).flatMap((version) => readSay(version.say).flat().flatMap((beat) => beat.pieces.map((piece) => piece.card))),
  ...language.letters.filter((letter) => letter.strange).map((letter) => letter.id),
].filter(Boolean));

// Do the words change with the person? In Arabic they do, in Japanese they do not.
export const changesWithPeople = (language) => linesOf(language).some((line) => line.man || line.woman);
