// Every sentence of the app that is not a lesson. The lessons are in js/content/.

export const APP_NAME = "Language app";

export const T = {
  back: "Back",
  close: "Close",

  home: {
    title: "Walk in and start talking",
    hint: "Pick a language.",
    front: (name) => `English to ${name}`,
  },

  language: {
    start: "Start talking",
    goOn: (line, all) => `Go on at line ${line} of ${all}`,
    again: "Again",
    learnLetters: "Learn the letters",
  },

  scene: {
    hear: "You hear",
    say: "You say",
    next: "Next line",
    all: "Show all lines",
    where: (line, all) => `Line ${line} of ${all}`,
    lines: "The conversation",
    howToRead: "How to read this",
    answers: "Tap the answer you want.",
    kana: "Simple letters",
    romaji: "In English letters",
    literally: "Word for word:",
    tip: "Tip:",
    // The goal of a scene starts with a verb, so it fits behind these words.
    canNow: (goal) => `You can now ${goal[0].toLowerCase()}${goal.slice(1)}`,
    done: "That was the whole conversation",
    again: "Again",
  },

  stuck: {
    title: "When you are stuck",
    hint: "Say one of these, in any conversation.",
  },

  people: {
    title: "People change the words",
    say: "Who are you talking to?",
    hear: "How do people talk to you?",
    choices: {
      say: { man: "A man", woman: "A woman" },
      hear: { man: "As to a man", woman: "As to a woman" },
    },
  },

  letters: {
    how: "How to make it",
    mistake: "The common mistake",
    word: "In a word",
    also: "Also",
    shapes: "The shape changes with its place in the word",
    alone: "Alone",
    start: "At the start",
    middle: "In the middle",
    end: "At the end",
    twin: "The same sound in the other alphabet, used for foreign words",
    open: (letters, name) => `${letters}: ${name}. Shows how to make this sound.`,
  },

  sound: {
    title: "Sound check",
    hint: "Hear the voices and pick one.",
    listen: "Listen",
    slow: "Slow",
    turnOn: (name) => `Read ${name} lines aloud`,
    isOn: "On. Every line has a Listen button.",
    isOff: "Off. No line has a Listen button.",
    voices: "Voices on this device",
    voicesOnline: "The voice in Chrome",
    online: (name) => `This device has no ${name} voice of its own, so the Google voice in Chrome reads the lines. Every line you play is sent to Google, and it needs the internet.`,
    shouldHear: "This is what you should hear",
    looking: "Looking for voices.",
    none: (name) => `There is no ${name} voice on this device.`,
    noneHelp: "You can add one in the settings of your phone or computer, where the voices for reading aloud are. Then come back here.",
    noneChrome: (name) => `On a computer there is a quicker way: open this page in Chrome. It has a ${name} voice of its own.`,
    lineOff: (name) => `The ${name} sound is off.`,
    lineNone: (name) => `No Listen buttons, because there is no ${name} voice on this device.`,
    lineOnline: "The Google voice reads the lines, over the internet.",
    failed: "The voice did not answer. Try once more, or pick another one in the sound check.",
    failedOnline: "The Google voice did not answer. It needs the internet. Try once more.",
    rowOn: (voice) => `On, with ${voice}`,
    rowOff: "Off. Listen first, then decide.",
    rowNone: "No voice on this device yet",
  },
};
