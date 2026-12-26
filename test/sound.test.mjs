// The voices. The two hard rules: Arabic starts off, and a voice of another language never reads.

import test from "node:test";
import assert from "node:assert/strict";
import arabic from "../js/content/arabic.js";
import japanese from "../js/content/japanese.js";
import { createSound, placeOf, voicesFor } from "../js/sound.js";
import { createStore } from "../js/store.js";
import { ARABIC_VOICE, ENGLISH_VOICE, JAPANESE_VOICE, memory, pretendSpeech, Utterance } from "./page.mjs";

const voice = (lang, more = {}) => ({ name: lang, lang, voiceURI: `voice ${lang}`, localService: true, ...more });
function start(voices, kept = memory()) {
  const speech = pretendSpeech(voices);
  const store = createStore(() => kept);
  const waits = [];
  const sound = createSound({ speech, Utterance, store, later: (work, wait) => waits.push({ work, wait }) });
  sound.start();
  return { speech, store, sound, waits };
}
const [hello] = arabic.scene.lines;
const [welcome] = japanese.scene.lines;

test("the Japanese sound starts on when there is a voice, the Arabic one starts off", () => {
  const { sound, speech } = start([ENGLISH_VOICE, JAPANESE_VOICE, ARABIC_VOICE]);
  assert.equal(sound.about(japanese).why, "");
  assert.equal(sound.about(arabic).why, "off");
  assert.equal(sound.line(arabic, hello.man), false);
  assert.equal(speech.read.length, 0);
});

test("only the learner turns the Arabic sound on, and the phone remembers it", () => {
  const kept = memory();
  const { sound, speech } = start([ARABIC_VOICE], kept);
  sound.turn(arabic, true);
  assert.equal(sound.line(arabic, hello.man), true);
  assert.deepEqual([speech.read[0].text, speech.read[0].voice, speech.read[0].lang], [hello.man.speak, ARABIC_VOICE, "ar-SA"]);
  assert.equal(start([ARABIC_VOICE], kept).sound.about(arabic).why, "");
  sound.turn(arabic, false);
  assert.equal(sound.line(arabic, hello.man), false);
});

test("a voice of another language is never picked, not even one with a similar short name", () => {
  const others = ["en-US", "arn-CL", "arz-EG", "jam-JM", "jav-ID", "jv-ID", "fa-IR", "he-IL", "zh-CN", "", "x", "a r"].map((lang) => voice(lang));
  for (const language of [arabic, japanese]) {
    assert.deepEqual(voicesFor(others, language), []);
    const { sound, speech } = start([...others, { name: "nothing", voiceURI: "n" }]);
    sound.turn(language, true);
    assert.equal(sound.about(language).voice, null);
    assert.equal(sound.line(language, language === arabic ? hello.man : welcome.both), false);
    for (const other of others) assert.equal(sound.sample(language, other), false);
    assert.equal(speech.read.length, 0);
  }
});

test("a voice picked for one language does not count for the other", () => {
  const { sound, store } = start([JAPANESE_VOICE, ARABIC_VOICE]);
  store.remember("voices", { arabic: JAPANESE_VOICE.voiceURI });
  assert.equal(sound.about(arabic).voice, ARABIC_VOICE);
});

test("a voice that would send the words over the internet is not used", () => {
  assert.deepEqual(voicesFor([voice("ja-JP", { localService: false })], japanese), []);
  assert.deepEqual(voicesFor([voice("ja-JP", { name: "Microsoft Nanami Online", localService: false })], japanese), []);
});

test("Google's voice reads Japanese on a device without its own voice, never Arabic, and never next to an own one", () => {
  const google = voice("ja-JP", { name: "Google 日本語", voiceURI: "Google 日本語", localService: false });
  const { sound, speech } = start([ENGLISH_VOICE, google]);
  const { voice: found, why, online } = sound.about(japanese);
  assert.deepEqual([found, why, online], [google, "", true]);
  assert.equal(sound.line(japanese, welcome.both), true);
  assert.equal(speech.read[0].voice, google);

  assert.deepEqual(voicesFor([google, JAPANESE_VOICE], japanese), [JAPANESE_VOICE]);
  assert.equal(start([google, JAPANESE_VOICE]).sound.about(japanese).online, false);
  const arab = voice("ar-SA", { name: "Google العربية", localService: false });
  assert.deepEqual(voicesFor([arab, google], arabic), []);
  assert.deepEqual(voicesFor([google], { ...japanese, voice: { ...japanese.voice, google: false } }), []);
});

test("the ways phones write a language are all understood", () => {
  for (const lang of ["ja-JP", "ja_JP", "ja", "JA-jp", "jpn-JPN", "jpn_JPN"]) assert.equal(voicesFor([voice(lang)], japanese).length, 1, lang);
  for (const lang of ["ar-SA", "ar_EG", "ar", "ar-001", "ara-XXX"]) assert.equal(voicesFor([voice(lang)], arabic).length, 1, lang);
  assert.equal(placeOf(voice("ar_SA")), "Saudi Arabia");
  assert.equal(placeOf(voice("ar-001")), "");
  assert.equal(placeOf(voice("")), "");
});

test("the voices nearest to Damascus come first, and the learner's own pick wins", () => {
  const all = ["ar-SA", "ar-JO", "ar-LB", "ar-SY"].map((lang) => voice(lang));
  assert.deepEqual(voicesFor(all, arabic).map((one) => one.lang), ["ar-SY", "ar-LB", "ar-JO", "ar-SA"]);
  const { sound } = start(all);
  sound.pick(arabic, all[0]);
  assert.equal(sound.about(arabic).voice, all[0]);
});

test("voices that arrive late are found, with a message and without one", () => {
  const first = start([]);
  let told = 0;
  first.sound.onChange(() => { told += 1; });
  assert.equal(first.sound.about(japanese).why, "looking");
  first.speech.arrive([JAPANESE_VOICE]);
  assert.equal(first.sound.about(japanese).why, "");
  assert.equal(told, 1);

  const second = start([]);
  second.speech.voices = [JAPANESE_VOICE]; // and nobody says so
  second.waits[0].work();
  assert.equal(second.sound.about(japanese).why, "");
});

test("after a while without a voice the app says there is none, and still finds one that comes later", () => {
  const { sound, speech, waits } = start([ENGLISH_VOICE]);
  assert.equal(sound.about(japanese).why, "none");
  const { sound: slow, waits: later } = start([]);
  for (const { work } of later) work();
  assert.equal(slow.about(japanese).why, "none");
  speech.voices = [ENGLISH_VOICE, JAPANESE_VOICE];
  waits.at(-1).work();
  assert.equal(sound.about(japanese).why, "");
});

test("a browser without any speech says so and does not fall over", () => {
  const sound = createSound({ speech: undefined, Utterance: undefined, store: createStore(() => memory()), later: () => {} });
  sound.start();
  sound.stop();
  assert.equal(sound.about(japanese).why, "none");
  assert.equal(sound.line(japanese, welcome.both), false);
});

test("the sample can be heard while the sound is off, because that is how to decide", () => {
  const { sound, speech } = start([ARABIC_VOICE]);
  assert.equal(sound.sample(arabic, ARABIC_VOICE), true);
  assert.equal(speech.read[0].text, arabic.voice.sample);
  assert.equal(sound.about(arabic).why, "off");
});

test("Slow is slower, a new line stops the old one, and a voice that fails is told", () => {
  const { sound, speech } = start([JAPANESE_VOICE]);
  const ends = [];
  sound.line(japanese, welcome.both, { onEnd: (failed) => ends.push(["first", failed]) });
  sound.line(japanese, welcome.both, { slow: true, onEnd: (failed) => ends.push(["second", failed]) });
  assert.ok(speech.read[1].rate < speech.read[0].rate);
  assert.deepEqual(ends, [["first", false]]);
  speech.read[0].onend(); // comes late, and must not end the second one
  speech.read[1].onerror({ error: "synthesis-failed" });
  assert.deepEqual(ends, [["first", false], ["second", true]]);
});
