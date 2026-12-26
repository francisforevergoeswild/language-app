// Which voices this phone has for the language, how they sound, and whether they may read.

import { scenesOf } from "../languages.js";
import { playButtons, pronunciation, topBar } from "../parts.js";
import { placeOf } from "../sound.js";
import { T } from "../texts.js";
import { el, heading, present } from "../ui.js";

// The sample is a line of the lessons. So the app can show what it should sound like.
function lineOfSample(language) {
  const { sample } = language.voice;
  for (const line of [...scenesOf(language).flatMap((scene) => scene.lines), ...language.stuck]) {
    for (const version of [line.both, line.man, line.woman, ...(line.choices ?? [])]) {
      if (version && [version.speak, version.jp, version.ar].includes(sample)) return { say: version.say, means: version.means ?? line.means };
    }
  }
  return null;
}

export function sound(app, { language }) {
  const { sound: voices } = app;
  const sample = lineOfSample(language);

  const state = el("span", { className: "switch-state" });
  const onOff = el("input", { type: "checkbox", role: "switch", onchange: () => voices.turn(language, onOff.checked) });
  const turn = el("label", { className: "panel turn" }, el("span", {}, el("b", {}, T.sound.turnOn(language.name)), state), onOff);

  const list = el("ul", { className: "voices" });
  let shown = null; // which voices are on the page, so picking one does not take the focus away
  let rows = [];
  function refresh() {
    const { voices: all, voice, on, why } = voices.about(language);
    onOff.checked = on;
    state.textContent = on ? T.sound.isOn : T.sound.isOff;
    turn.hidden = !voice;
    const now = JSON.stringify([why === "looking", all.map((one) => one.voiceURI)]);
    if (now !== shown) {
      shown = now;
      rows = all.map((one) => {
        const input = el("input", { type: "radio", name: "voice", onchange: () => voices.pick(language, one) });
        const place = placeOf(one);
        return { one, input, node: el("li", {},
          el("label", {}, input, el("span", {}, el("b", {}, one.name), place && el("span", {}, place))),
          playButtons((options) => voices.sample(language, one, options), voices.stop, one.name)) };
      });
      list.replaceChildren(...rows.map((row) => row.node));
      missing.replaceChildren(...present(voice ? [] : why === "looking" ? [el("p", {}, T.sound.looking)]
        : [el("p", {}, el("b", {}, T.sound.none(language.name))), el("p", {}, T.sound.noneHelp)]));
      missing.hidden = Boolean(voice);
      found.hidden = !voice;
      note.hidden = !voice;
    }
    for (const { one, input } of rows) input.checked = one === voice || one.voiceURI === voice?.voiceURI;
  }
  const note = el("p", { className: "intro" }, language.voice.note); // about the voice, so it needs one
  const missing = el("div", { className: "panel" });
  const found = el("section", { className: "panel" },
    el("h2", {}, T.sound.voices),
    sample && el("div", { className: "sample" }, el("p", { className: "hint" }, T.sound.shouldHear),
      pronunciation(app, language, sample.say), el("p", { className: "means" }, sample.means)),
    list);
  refresh();

  return {
    title: T.sound.title,
    refresh,
    node: el("div", { className: "screen" },
      topBar(app, language),
      heading(T.sound.title),
      note,
      missing, found, turn),
  };
}
