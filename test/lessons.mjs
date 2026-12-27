// Two small made up languages, not a test itself. PLAIN has only what every language has. FULL has every field a
// lesson can have. So the tests of the screens do not depend on the real lessons, which change.

const word = (say, means, ar = "كلمة") => ({ ar, speak: "كَلِمَة", say, means });
const line = (who, say, means, more = {}) => ({ who, both: word(say, undefined), means, ...more });
const letter = (id, sign, more = {}) => ({ id, letter: sign, name: id, short: `Short ${id}`, word: word(`${id}-ba`, `word of ${id}`), ...more });

const frame = {
  detail: "Made up", lang: "ar", dir: "rtl", howToRead: ["Read it like English."],
  stuck: [{ both: word("SHOO", undefined), means: "What?" }],
  lettersTitle: "The letters", lettersWhy: "There are a few.", sounds: [],
  voice: { startsOn: false, prefer: [], sample: "كَلِمَة", note: "A note." },
};

const own = { how: ["Do this."], mistake: "Do not do that." };

export const PLAIN = {
  ...frame, id: "plain", name: "Plain",
  scene: { id: "shop", title: "The shop", goal: "Buy bread.", lines: [line("you", "MAR-ha-ba", "Hello."), line("them", "AH-la", "Hi.")] },
  letters: [letter("ain", "ع", own), letter("hha", "ح", own)],
};

const THROAT = {
  id: "throat", title: "From the throat", why: "They come from deep down.", how: ["Group step."], mistake: "Group mistake.",
  letters: [letter("ain", "ع", { ...own, look: "It is open on one side.", twin: "غ" }), letter("hha", "ح"), letter("tie", "ة", { shapes: ["alone", "end"] }), letter("stop", "ء", { shapes: [] })],
};
const EASY = {
  id: "easy", title: "The easy ones", why: "You know them.", how: ["Easy step."],
  letters: ["ب", "ت", "د", "ر", "ز", "س", "ف"].map((sign, i) => letter(`easy${"abcdefg"[i]}`, sign, { short: undefined, twin: i ? "ك" : undefined })),
};

export const FULL = {
  ...frame, id: "full", name: "Full",
  scene: {
    id: "shop", title: "The shop", goal: "Buy bread and leave.",
    lines: [
      line("them", "AH-la", "Welcome."),
      { who: "you", man: word("BED-dak KHUB-iz", undefined), woman: word("BED-dik KHUB-iz", undefined), means: "I want bread.",
        swaps: [word("{A|ain}H-weh", "coffee", "قهوة"), word("shy", "tea", "شاي")] },
      { who: "you", before: "The till.", choices: [{ label: "Yes", ...word("EH", "Yes, please.") }, { label: "No", ...word("LA, SHOOK-ran", "No, thank you.") }] },
      { who: "them", man: word("AL-la MA-ak", undefined), woman: word("AL-la MA-ik", undefined), means: "Goodbye.", tip: "Walk out." },
    ],
  },
  scenes: [
    { id: "taxi", title: "The taxi", goal: "Get home.", lines: [line("you", "MAR-ha-ba", "Hello."), line("them", "AH-la", "Hi."), line("you", "LA", "No.")] },
    { id: "friends", title: "Friends", goal: "Meet people.", lines: [line("you", "KEE-fak", "How are you?"), line("them", "TA-mam", "Good.")] },
  ],
  letterGroups: [THROAT, EASY],
  letters: [...THROAT.letters, ...EASY.letters],
  alphabets: [{ id: "letter", name: "The first" }, { id: "twin", name: "The second" }],
  numbers: {
    title: "Numbers", why: "For prices.",
    list: [{ n: "1", sign: "١", ...word("WAA-{hh|hha}ad", undefined, "واحد") }, { n: "20", sign: "٢٠", ...word("ish-REEN", undefined, "عشرين") }],
    tips: ["Prices are rounded."],
  },
};
