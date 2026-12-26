// Which languages there are, and how the rest of the app finds its way in their content.

import arabic from "./content/arabic.js";
import japanese from "./content/japanese.js";

export const LANGUAGES = [japanese, arabic];

// The first scene is "scene". Every further one goes into the list "scenes".
export const scenesOf = (language) => [language.scene, ...(language.scenes ?? [])].filter(Boolean);

// A letter or a sound has one card, and underlined letters point to it by its id.
export const cardsOf = (language) => [...language.letters, ...(language.sounds ?? [])];
export const cardOf = (language, id) => cardsOf(language).find((card) => card.id === id);

// Do the words change with the person? In Arabic they do, in Japanese they do not.
export const changesWithPeople = (language) =>
  [...scenesOf(language).flatMap((scene) => scene.lines), ...language.stuck].some((line) => line.man || line.woman);
