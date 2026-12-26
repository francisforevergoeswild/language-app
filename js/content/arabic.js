// Syrian Arabic, the way it is spoken in Damascus.
//
// How "say" is written: plain English letters only. No numbers, no accents, no special signs.
//   CAPITALS        the loud part of the word
//   -               a new beat
//   {letters|card}  a sound English does not have. The app underlines the letters, and a tap opens the card.
//
// "ar" is what the learner reads. "speak" is the same line with vowel marks, for a voice that reads it aloud.
// A line that changes with the person has "man" and "woman". For a line you say, that is the person you talk to.
// For a line you hear, that is you.

export default {
  id: "arabic",
  name: "Arabic",
  detail: "Syrian, the way Damascus talks",
  lang: "ar",
  dir: "rtl",
  howToRead: [
    "Read it like English. CAPITALS are the loud part.",
    "AY sounds like day. EE like see. OO like moon. AA is a long, open a.",
    "Underlined means English does not have this sound. Tap it to learn it.",
  ],

  scene: {
    id: "corner-shop",
    title: "The corner shop",
    goal: "Buy a bottle of water, pay, and leave the way people there do.",
    lines: [
      {
        who: "you",
        man: { ar: "يعطيك العافية", speak: "يَعْطِيكْ الْعَافْيِة", say: "y{aa|ain}-{T|taa}EEK il {AA|ain}F-yeh" },
        woman: { ar: "يعطيكي العافية", speak: "يَعْطِيكِي الْعَافْيِة", say: "y{aa|ain}-{T|taa}EE-kil {AA|ain}F-yeh" },
        means: "Hello, to someone who is working.",
        literally: "May God give you strength.",
        tip: "Say it to a shopkeeper, a driver, a cleaner, anyone at work. People warm up to you at once.",
      },
      {
        who: "them",
        man: { ar: "الله يعافيك، تفضل", speak: "اللّٰه يْعَافِيكْ، تْفَضَّلْ", say: "AL-la yi-{aa|ain}-FEEK. TFA{D|taa}-{d|taa}al" },
        woman: { ar: "الله يعافيكي، تفضلي", speak: "اللّٰه يْعَافِيكِي، تْفَضَّلِي", say: "AL-la yi-{aa|ain}-FEE-kee. TFA{D|taa}-{d|taa}a-lee" },
        means: "You too. Go ahead, what can I get you?",
        literally: "May God keep you well. Please, go ahead.",
        tip: "The last word is everywhere. It means come in, sit down, go ahead, and here you are.",
      },
      {
        who: "you",
        man: { ar: "بدي قنينة مي، لو سمحت", speak: "بَدِّي أَنِّينِةْ مَيّ، لَوْ سَمَحْتْ", say: "BED-dee {a|qaf}n-NEE-net MY, law sa-MA{HH|hha}T" },
        woman: { ar: "بدي قنينة مي، لو سمحتي", speak: "بَدِّي أَنِّينِةْ مَيّ، لَوْ سَمَحْتِي", say: "BED-dee {a|qaf}n-NEE-net MY, law sa-MA{HH|hha}-tee" },
        means: "I want a bottle of water, please.",
        tip: "BED-dee means I want. Put anything after it and you have a sentence. It is normal in Syria, not rude.",
      },
      {
        who: "them",
        man: { ar: "تكرم عينك. بدك شي تاني؟", speak: "تِكْرَمْ عِينَكْ. بَدَّكْ شِي تَانِي؟", say: "TIK-ram {AY|ain}-nak. BED-dak shee TAA-nee?" },
        woman: { ar: "تكرم عينك. بدك شي تاني؟", speak: "تِكْرَمْ عِينِكْ. بَدِّكْ شِي تَانِي؟", say: "TIK-ram {AY|ain}-nik. BED-dik shee TAA-nee?" },
        means: "With pleasure. Do you want anything else?",
        literally: "May your eye be honored.",
        tip: "The spelling is the same for a man and a woman. Only the last sound changes.",
      },
      {
        who: "you",
        both: { ar: "لا، بس هيك. قديش؟", speak: "لَا، بَسْ هِيكْ. أَدِّيشْ؟", say: "LA, bas HAYK. {a|qaf}d-DAYSH?" },
        means: "No, just that. How much?",
        tip: "Pointing at something? Add HAAD: how much is this?",
      },
      {
        who: "them",
        both: { ar: "خمسين ليرة", speak: "خَمْسِينْ لِيرَة", say: "{kh|kha}am-SEEN LAY-ra" },
        means: "Fifty lira.",
        tip: "Only an example, the price will be different. If you miss the number, ask them to show you.",
      },
      {
        who: "you",
        man: { ar: "تفضل", speak: "تْفَضَّلْ", say: "TFA{D|taa}-{d|taa}al" },
        woman: { ar: "تفضلي", speak: "تْفَضَّلِي", say: "TFA{D|taa}-{d|taa}a-lee" },
        means: "Here you are.",
        tip: "Say it as you hand over the money. It is the same word they greeted you with.",
      },
      {
        who: "you",
        both: { ar: "يسلمو. مع السلامة", speak: "يِسْلَمُو. مَعْ السَّلَامِة", say: "YIS-la-moo. m{aa|ain}s sa-LAA-meh" },
        means: "Thanks. Goodbye.",
        tip: "YIS-la-moo is the everyday thank you between people.",
      },
      {
        who: "them",
        man: { ar: "الله معك", speak: "اللّٰه مَعَكْ", say: "AL-la MA-{ak|ain}" },
        woman: { ar: "الله معك", speak: "اللّٰه مَعِكْ", say: "AL-la MA-{ik|ain}" },
        means: "Goodbye.",
        literally: "God be with you.",
        tip: "This is the answer to your goodbye. You are done, you can walk out.",
      },
    ],
  },

  stuck: [
    { both: { ar: "ما فهمت", speak: "مَا فْهِمْتْ", say: "ma FHIMT" }, means: "I didn't understand." },
    {
      man: { ar: "شوي شوي، لو سمحت", speak: "شْوَيّ شْوَيّ، لَوْ سَمَحْتْ", say: "SHWY shwy, law sa-MA{HH|hha}T" },
      woman: { ar: "شوي شوي، لو سمحتي", speak: "شْوَيّ شْوَيّ، لَوْ سَمَحْتِي", say: "SHWY shwy, law sa-MA{HH|hha}-tee" },
      means: "Slowly, please.",
      note: "SHWY rhymes with why.",
    },
    { both: { ar: "شو يعني؟", speak: "شُو يَعْنِي؟", say: "shoo Y{AA|ain}-nee?" }, means: "What does that mean?" },
  ],

  lettersTitle: "Five sounds English does not have",
  lettersWhy: "Arabic has 28 letters. These five are in the shop conversation, and they are the ones that trip people up.",
  // The app builds the start, middle and end shapes of a letter by itself.
  letters: [
    {
      id: "ain", letter: "ع", name: "ayn", short: "The squeeze",
      how: ["Say a long aah.", "While it sounds, squeeze the middle of your throat, as if you were lifting something heavy.", "Keep your voice on. The aah turns tight."],
      mistake: "Skipping it. The word then sounds like a different one, so a clumsy squeeze is better than none.",
      word: { ar: "عين", speak: "عِينْ", say: "{AY|ain}N", means: "eye" },
    },
    {
      id: "hha", letter: "ح", name: "hha", short: "The foggy window",
      how: ["Breathe out on a cold window to fog it up.", "Do it again, tighter and lower in your throat.", "Only air. No voice, and nothing scratches."],
      mistake: "Saying a soft English h. This one is stronger and comes from deeper down.",
      word: { ar: "حليب", speak: "حَلِيبْ", say: "{hh|hha}a-LEEB", means: "milk" },
    },
    {
      id: "kha", letter: "خ", name: "kha", short: "The scratch",
      how: ["Put your tongue where you say k, but do not close it all the way.", "Blow air through the gap.", "It scratches a little, like the end of the Scottish word loch."],
      mistake: "Saying k. If the air stops, it is a k. This sound can go on as long as your breath.",
      word: { ar: "خبز", speak: "خِبِزْ", say: "{KH|kha}I-biz", means: "bread" },
    },
    {
      id: "qaf", letter: "ق", name: "aaf", short: "The catch",
      how: ["Say uh-oh, and notice the little stop in the middle.", "That stop is this letter in Damascus.", "At the start of a word, just begin the vowel sharply."],
      mistake: "Learning only the book sound. In books this letter is a k from deep in the throat. In Damascus you hear that one in a few words, such as the name of the Quran.",
      word: { ar: "قهوة", speak: "أَهْوِة", say: "{A|qaf}H-weh", means: "coffee" },
    },
    {
      id: "taa", letter: "ط", name: "Taa", short: "The heavy one",
      how: ["Say t, but lay your tongue wide and flat.", "Lift the back of your tongue, as if your mouth were bigger inside.", "The vowel next to it gets darker, closer to aw."],
      mistake: "Hitting it harder. It is not louder than a t, only deeper.",
      also: "ض is the same trick with a d. It is in TFAD-dal, from the shop.",
      word: { ar: "طاولة", speak: "طَاوْلِة", say: "{T|taa}AAW-leh", means: "table" },
    },
  ],
  sounds: [],

  voice: {
    startsOn: false,
    prefer: ["ar-SY", "ar-LB", "ar-JO", "ar-PS"],
    sample: "يَعْطِيكْ الْعَافْيِة",
    note: "The Arabic voice in a phone or a computer is usually made for formal Arabic, the kind in the news. It can say these lines wrong, so it stays off until you decide it is good enough.",
  },
};
