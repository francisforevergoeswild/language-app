// The address of each screen. It stands behind the "#", so the back button of the phone works.
//
//   #/arabic                      the page of a language
//   #/arabic/scene/corner-shop    a scene
//   #/arabic/letters/ain          the letters, at one of them
//   #/arabic/sound                the sound check

import { scenesOf } from "./languages.js";

export const to = {
  home: () => "#/",
  language: (language) => `#/${language.id}`,
  scene: (language, scene) => `#/${language.id}/scene/${scene.id}`,
  letters: (language, letter) => `#/${language.id}/letters${letter ? `/${letter.id}` : ""}`,
  sound: (language) => `#/${language.id}/sound`,
};

// An address nobody knows leads to the nearest page that exists.
export function readRoute(address, languages) {
  const [id, screen, part] = address.replace(/^#?\/?/, "").split("/");
  const language = languages.find((one) => one.id === id);
  if (!language) return { screen: "home" };
  if (screen === "scene") {
    const scene = scenesOf(language).find((one) => one.id === part);
    if (scene) return { screen, language, scene };
  }
  if (screen === "letters") return { screen, language, letter: language.letters.find((one) => one.id === part) };
  if (screen === "sound") return { screen, language };
  return { screen: "language", language };
}
