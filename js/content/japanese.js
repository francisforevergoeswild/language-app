// Japanese, polite and everyday.
//
// How "say" is written: plain English letters only. No numbers, no accents, no special signs.
//   -               a new beat. Every beat is the same length, and none is louder.
//   {letters|card}  a sound English does not have. The app underlines the letters, and a tap opens the card.
//
// "jp" is what the learner sees on signs. "kana" is the same line in simple letters. "romaji" is the usual
// way to write Japanese in English letters, the one on street signs.

export default {
  id: "japanese",
  name: "Japanese",
  detail: "Polite, the way you talk to people you don't know",
  lang: "ja",
  dir: "ltr",
  howToRead: [
    "Read it like English, flat and even. Every beat is the same length, and none is louder.",
    "AH as in father. EE as in see. OO as in moon. EH as in bed. OH as in go.",
    "Underlined means English does not have this sound. Tap it to learn it.",
  ],

  scene: {
    id: "convenience-store",
    title: "The convenience store",
    goal: "Find the water, answer the two questions everybody gets at the till, and pay.",
    lines: [
      {
        who: "them",
        both: { jp: "いらっしゃいませ。", kana: "いらっしゃいませ", romaji: "irasshaimase", say: "ee-{r|ra}ah{s|pause}-shah-ee-mah-seh" },
        means: "Welcome.",
        tip: "Everybody who walks in hears it. You don't have to answer.",
      },
      {
        who: "you",
        both: { jp: "すみません、お水はどこですか。", kana: "すみません、おみずは どこですか", romaji: "sumimasen, omizu wa doko desu ka", say: "soo-mee-mah-sen, oh-mee-zoo wah doh-koh dess kah" },
        means: "Excuse me, where is the water?",
        tip: "Swap oh-mee-zoo for anything you are looking for. The first word means excuse me and sorry, and it opens any question.",
      },
      {
        who: "them",
        both: { jp: "あちらです。", kana: "あちらです", romaji: "achira desu", say: "ah-chee-{r|ra}ah dess" },
        means: "Over there.",
        tip: "Watch their hand, it shows you the way.",
      },
      {
        who: "them",
        before: "You also took a boxed meal. Now you are at the till.",
        both: { jp: "お弁当、温めますか。", kana: "おべんとう、あたためますか", romaji: "obentou, atatamemasu ka", say: "oh-ben-{toh|long}, ah-tah-tah-meh-mahss kah" },
        means: "Shall I heat up your meal?",
      },
      {
        who: "you",
        choices: [
          { label: "Yes", jp: "はい、お願いします。", kana: "はい、おねがいします", romaji: "hai, onegai shimasu", say: "hah-ee, oh-neh-gah-ee shee-mahss", means: "Yes, please." },
          { label: "No", jp: "大丈夫です。", kana: "だいじょうぶです", romaji: "daijoubu desu", say: "dah-ee-{joh|long}-boo dess", means: "No, thank you." },
        ],
        tip: "The no really means it's fine. At a till, people hear it as no, thank you.",
      },
      {
        who: "them",
        both: { jp: "袋はご利用ですか。", kana: "ふくろは ごりようですか", romaji: "fukuro wa goriyou desu ka", say: "{f|fu}oo-koo-{r|ra}oh wah goh-{r|ra}ee-{yoh|long} dess kah" },
        means: "Do you need a bag?",
        tip: "Listen for the first word, the bag. The rest changes from shop to shop.",
      },
      {
        who: "you",
        choices: [
          { label: "Yes", jp: "はい、お願いします。", kana: "はい、おねがいします", romaji: "hai, onegai shimasu", say: "hah-ee, oh-neh-gah-ee shee-mahss", means: "Yes, please." },
          { label: "No", jp: "大丈夫です。", kana: "だいじょうぶです", romaji: "daijoubu desu", say: "dah-ee-{joh|long}-boo dess", means: "No, thank you." },
        ],
        tip: "The same two answers again. They carry you through most of the till.",
      },
      {
        who: "them",
        both: { jp: "650円です。", kana: "ろっぴゃくごじゅうえんです", romaji: "roppyaku gojuu en desu", say: "{r|ra}oh{p|pause}-pyah-koo goh-{joo|long} en dess" },
        means: "That is 650 yen.",
        tip: "Too fast? Look at the screen of the till, the number is there.",
      },
      {
        who: "you",
        both: { jp: "カードでお願いします。", kana: "カードで おねがいします", romaji: "kaado de onegai shimasu", say: "{kah|long}-doh deh oh-neh-gah-ee shee-mahss" },
        means: "By card, please.",
        tip: "Cash is gen-keen, so gen-keen deh works the same way.",
      },
      {
        who: "them",
        both: { jp: "ありがとうございました。", kana: "ありがとうございました", romaji: "arigatou gozaimashita", say: "ah-{r|ra}ee-gah-{toh|long} goh-zah-ee-mahsh-tah" },
        means: "Thank you.",
        tip: "A small nod is a good answer. You are done.",
      },
    ],
  },

  stuck: [
    { both: { jp: "すみません、わかりません。", kana: "すみません、わかりません", romaji: "sumimasen, wakarimasen", say: "soo-mee-mah-sen, wah-kah-{r|ra}ee-mah-sen" }, means: "Sorry, I don't understand." },
    { both: { jp: "もう一度お願いします。", kana: "もういちど おねがいします", romaji: "mou ichido onegai shimasu", say: "{moh|long} ee-chee-doh oh-neh-gah-ee shee-mahss" }, means: "One more time, please." },
    { both: { jp: "ゆっくりお願いします。", kana: "ゆっくり おねがいします", romaji: "yukkuri onegai shimasu", say: "yoo{k|pause}-koo-{r|ra}ee oh-neh-gah-ee shee-mahss" }, means: "Slowly, please." },
  ],

  lettersTitle: "The five sounds behind everything",
  lettersWhy: "Almost every Japanese letter is one of these five with another sound in front: k and ah make か, kah. Get these right and the rest is easy.",
  letters: [
    {
      id: "a", letter: "あ", twin: "ア", name: "ah", short: "Open",
      how: ["Say the a in father.", "Make it short and stop."],
      mistake: "Stretching it. One beat, then done.",
      word: { jp: "雨", kana: "あめ", romaji: "ame", say: "ah-meh", means: "rain" },
    },
    {
      id: "i", letter: "い", twin: "イ", name: "ee", short: "The small smile",
      how: ["Say the ee in see.", "Make it short, with your lips a little wide."],
      mistake: "Saying the i in sit. It is always ee.",
      word: { jp: "犬", kana: "いぬ", romaji: "inu", say: "ee-noo", means: "dog" },
    },
    {
      id: "u", letter: "う", twin: "ウ", name: "oo", short: "Lazy lips",
      how: ["Say the oo in moon.", "Now say it again without pushing your lips forward.", "Keep them flat and relaxed."],
      mistake: "Making a round kiss with your lips. That is the English one.",
      word: { jp: "海", kana: "うみ", romaji: "umi", say: "oo-mee", means: "sea" },
    },
    {
      id: "e", letter: "え", twin: "エ", name: "eh", short: "Short and plain",
      how: ["Say the e in bed.", "Stop before it turns into anything else."],
      mistake: "Letting it slide into the ay in day.",
      word: { jp: "駅", kana: "えき", romaji: "eki", say: "eh-kee", means: "station" },
    },
    {
      id: "o", letter: "お", twin: "オ", name: "oh", short: "Round and still",
      how: ["Start the o in go.", "Stop halfway. Your lips do not move."],
      mistake: "The English o ends in a small w. Cut that part off.",
      word: { jp: "お茶", kana: "おちゃ", romaji: "ocha", say: "oh-chah", means: "tea" },
    },
  ],
  sounds: [
    {
      id: "ra", letter: "ら", name: "The quick tap", short: "Not an R, not an L",
      how: ["Say butter the fast American way, and feel your tongue in the middle.", "That one quick tap behind your top teeth is the sound.", "Tap once and move on."],
      mistake: "Curling your tongue back for an English r.",
    },
    {
      id: "long", letter: "う", name: "Two beats", short: "Hold it",
      how: ["Keep the sound going for two beats, not one.", "Do not make it louder or higher, only longer."],
      mistake: "Cutting it short. oh-bah-sahn is an aunt, and with a long bah she becomes a grandmother.",
      also: "In foreign words it is written as a long line, as in カード.",
    },
    {
      id: "pause", letter: "っ", name: "The silent beat", short: "Wait for it",
      how: ["Get your mouth ready for the next sound.", "Hold still for one silent beat.", "Then let go."],
      mistake: "Rushing over it. kee-teh means come here, and with the silent beat in the middle it is a stamp.",
    },
    {
      id: "fu", letter: "ふ", name: "The soft blow", short: "Between f and h",
      how: ["Blow softly through both lips, as if you were cooling soup.", "Your teeth do not touch your lip."],
      mistake: "Biting your lip for an English f.",
    },
  ],

  voice: {
    startsOn: true,
    prefer: ["ja-JP"],
    sample: "すみません、お水はどこですか。",
    note: "This voice is built into your device. Nothing is sent anywhere.",
    google: true, // Chrome on a computer has a good one, for a device without its own
  },
};
