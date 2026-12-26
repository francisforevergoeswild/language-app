// The voices of the phone or the computer. They read a line aloud.
//
// Two rules stand above everything here:
//   A voice of another language never reads a line.
//   A voice that sends the words to a company over the internet is not used, with one exception: the
//   voice of Google in Chrome, for a language that allows it, on a device without a voice of its own.
//   The app says so wherever that voice can be heard.

import { spokenOf } from "./line.js";

const NORMAL = 1;
const SLOW = 0.6;
const LOOK_AGAIN = [250, 1000, 2500, 5000]; // some phones hand out their voices late, and some never say so
const LONG_ENOUGH = 2500; // no voice until then means there is none

// "ja_JP", "ja-jp" and "jpn-JPN" are all Japanese, and the first two say where: in Japan.
function languageOf(voice) {
  const [name, ...more] = String(voice.lang ?? "").split(/[-_]/);
  const place = more.find((part) => /^[a-z]{2}$/i.test(part));
  try {
    return [Intl.getCanonicalLocales(name)[0], place?.toUpperCase()].filter(Boolean).join("-");
  } catch {
    return ""; // not a language
  }
}
const speaks = (voice, language) => languageOf(voice).split("-")[0] === language.lang;
const online = (voice) => voice?.localService === false;
const ofGoogle = (voice) => /^Google /.test(voice.name ?? "");

// The voices that may read this language, the best ones first.
export function voicesFor(all, language) {
  const { prefer, google } = language.voice;
  const rank = (voice) => {
    const place = prefer.indexOf(languageOf(voice));
    return place < 0 ? prefer.length : place;
  };
  const able = all.filter((voice) => speaks(voice, language));
  const own = able.filter((voice) => !online(voice));
  return (own.length || !google ? own : able.filter(ofGoogle))
    .sort((a, b) => rank(a) - rank(b) || Number(Boolean(b.default)) - Number(Boolean(a.default)));
}

// "Saudi Arabia" for a voice with the language "ar-SA".
export function placeOf(voice) {
  try {
    const [, place] = languageOf(voice).split("-");
    return place ? new Intl.DisplayNames(["en"], { type: "region" }).of(place) : "";
  } catch {
    return "";
  }
}

export function createSound({ speech, Utterance, store, later = setTimeout }) {
  const listeners = new Set();
  let all = [];
  let looked = !speech; // false while the voices may still be on their way
  let current = null; // the line that is being read. It has to be held, or some browsers forget it half way
  let known = "";

  function look() {
    try {
      all = [...(speech?.getVoices() ?? [])];
    } catch {
      all = [];
    }
    if (all.length) looked = true;
    tellIfNew();
  }
  function tellIfNew() {
    const now = JSON.stringify([looked, all.map((voice) => voice.voiceURI)]);
    if (now === known) return;
    known = now;
    tell();
  }
  function tell() {
    for (const listener of listeners) listener();
  }

  // What is true for a language right now. "why" is empty when lines can be read aloud, and "online" is
  // true when the voice is Google's and gets the lines over the internet.
  function about(language) {
    const voices = voicesFor(all, language);
    const picked = store.state.voices[language.id];
    const voice = voices.find((one) => one.voiceURI === picked) ?? voices[0] ?? null;
    const wanted = store.state.sound[language.id];
    const on = typeof wanted === "boolean" ? wanted : language.voice.startsOn === true;
    const why = !voice ? (looked ? "none" : "looking") : on ? "" : "off";
    return { voices, voice, on, why, online: online(voice) };
  }

  // Has to run inside the tap itself. An iPhone stays silent otherwise.
  function read(text, voice, language, { slow = false, onEnd = () => {} } = {}) {
    if (!speech || !voice || !text || !speaks(voice, language)) return false;
    stop();
    const utterance = new Utterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang.replaceAll("_", "-");
    utterance.rate = slow ? SLOW : NORMAL;
    const mine = { utterance, onEnd };
    const end = (failed) => {
      if (current !== mine) return;
      current = null;
      onEnd(failed);
    };
    utterance.onend = () => end(false);
    utterance.onerror = ({ error }) => end(!["canceled", "interrupted"].includes(error));
    current = mine;
    speech.speak(utterance);
    return true;
  }

  function stop() {
    if (!speech) return;
    const before = current;
    current = null;
    if (before || speech.speaking || speech.pending) speech.cancel();
    before?.onEnd(false);
  }

  return {
    about,
    stop,
    // A line of a conversation, only when the sound of its language is on.
    line(language, version, options) {
      const { voice, why } = about(language);
      return why === "" && read(spokenOf(version), voice, language, options);
    },
    // The sample for the sound check. It works while the sound is off, because that is how to decide.
    sample: (language, voice, options) => read(language.voice.sample, voice, language, options),
    turn(language, on) {
      if (!on) stop();
      store.remember("sound", { [language.id]: on });
      tell();
    },
    pick(language, voice) {
      store.remember("voices", { [language.id]: voice.voiceURI });
      tell();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    look,
    start() {
      look();
      if (!speech) return;
      speech.addEventListener?.("voiceschanged", look);
      for (const wait of LOOK_AGAIN) {
        later(() => {
          if (wait >= LONG_ENOUGH) looked = true;
          look();
        }, wait);
      }
    },
  };
}
