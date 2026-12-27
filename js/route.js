// The address of each screen. It stands behind the "#", so the back button of the phone works.
//
//   #/arabic                          the page of a language
//   #/arabic/scene/corner-shop        a conversation
//   #/arabic/practice/corner-shop     the same one, with the learner talking
//   #/arabic/letters                  all letters, in their groups
//   #/arabic/letters/throat           one group
//   #/arabic/letters/ain              the group of a letter, at that letter
//   #/arabic/practice/letters         a round of letters
//   #/arabic/numbers                  the numbers
//   #/arabic/sound                    the sound check

import { allLetters, groupOf, groupsOf, scenesOf } from "./languages.js";

export const to = {
  home: () => "#/",
  language: (language) => `#/${language.id}`,
  scene: (language, scene) => `#/${language.id}/scene/${scene.id}`,
  practice: (language, scene) => `#/${language.id}/practice/${scene.id}`,
  // "part" is a group or a letter.
  letters: (language, part) => `#/${language.id}/letters${part?.id ? `/${part.id}` : ""}`,
  round: (language) => `#/${language.id}/practice/letters`,
  numbers: (language) => `#/${language.id}/numbers`,
  sound: (language) => `#/${language.id}/sound`,
};

function readLetters(language, part) {
  const letter = language.letters.find((one) => one.id === part);
  const groups = groupsOf(language);
  if (!groups.length) return { screen: "group", language, group: allLetters(language), letter };
  const group = groups.find((one) => one.id === part) ?? (letter && groupOf(language, letter));
  return group ? { screen: "group", language, group, letter } : { screen: "letters", language };
}

// An address nobody knows leads to the nearest page that exists.
export function readRoute(address, languages) {
  const [id, screen, part] = address.replace(/^#?\/?/, "").split("/");
  const language = languages.find((one) => one.id === id);
  if (!language) return { screen: "home" };
  if (screen === "letters") return readLetters(language, part);
  if (screen === "practice" && part === "letters") return { screen: "round", language };
  if (screen === "scene" || screen === "practice") {
    const scene = scenesOf(language).find((one) => one.id === part);
    if (scene) return { screen, language, scene };
  }
  if (screen === "numbers" && language.numbers) return { screen, language };
  if (screen === "sound") return { screen, language };
  return { screen: "language", language };
}

// The page above this one, for somebody who was led right here from outside.
export function above({ screen, language, group }) {
  if (!language || screen === "language") return to.home();
  return screen === "group" && group.id ? to.letters(language) : to.language(language);
}
