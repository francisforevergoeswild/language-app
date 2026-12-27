# Language app

Learn to talk in real situations. Two directions so far: English to Japanese, and English to Arabic the way
people talk in Damascus.

It is a web app for the Home Screen of an iPhone or an Android phone. There is no store, no account and no
advertising, and nothing leaves the phone.

"Language app" is a working name.

## What it does

- **Seven conversations per language, one line at a time.** What you hear and what you say: the shop, meeting somebody, getting
  around, eating out, making plans, the pharmacy. Under some lines there are other words that fit in the same place.
- **Then you say it yourself.** The app plays the other person. On your turn there is only what you want to say, in English. You say it out
  loud, and only then look.
- **Every line is written the way an English speaker would say it.** Plain English letters, no numbers, no accents, no
  signs to learn first. CAPITALS are the loud part.
- **Underlined letters are sounds that English does not have.** A tap opens a card that shows how to make the sound.
- **All the letters, in small groups,** with how to make each one, the common mistake, and a word. A short round of eight practices them.
- **The numbers,** with the sign, how to say it, and what is good to know about prices.
- **Lines for when you are stuck,** one tap away from every line.
- **In Arabic, people change the words.** Two choices, who you are talking to and how people talk to you, pick the right version.
- **Nothing is locked.** The one filled button on a page is the next thing to do, and everything else is open too.
- **It works without a connection** after the first visit.

## The sound

The voice of the phone itself can read a line aloud. Three rules:

1. A voice of another language never reads a line.
2. A voice that sends the words to a company over the internet is not used, with one exception: when a computer has no Japanese voice of
   its own, the Japanese voice of Google in Chrome reads the lines. The app says so next to the lines and in the sound check.
3. The Arabic sound starts off. The Arabic voice in a phone is usually made for formal Arabic, so the learner listens first and decides.

Without a voice there are no Listen buttons, and one short line says why.

## Try it on your computer

You need Node.js 22 or newer. There is nothing to install and no build step.

```
node tools/serve.mjs
```

Then open `http://localhost:4173`. With `--wifi` the server also answers phones in the same home network and prints the
address for them. A phone gets no offline copy that way, because browsers keep one only for a secure (https) address
or for localhost.

The tests need nothing else either:

```
node --test
```

## Put it on a phone

Open its address in the browser of the phone. On an iPhone or iPad: Share, then Add to Home Screen. On Android: the menu
of Chrome, then Add to Home screen. It needs iOS or iPadOS 16.4 or newer, or a current Chrome.

The page is plain files, so any host for plain files will do. All paths are relative, and it works in a folder too.

## Add a scene

Everything about a language is in one file: `js/content/arabic.js` or `js/content/japanese.js`. The first lines of each file explain how a
pronunciation is written. The first scene is `scene`. Put every further one into the list `scenes`, next to it:

```js
scenes: [
  {
    id: "taxi",                       // part of its address, so do not change it later. Not "letters", that one is taken
    title: "The taxi",
    goal: "Get home and pay.",        // starts with a verb, because the app also says: You can now get home and pay.
    lines: [
      {
        who: "you",                   // or "them"
        before: "The taxi stops.",    // a small stage direction above the line, if there is one
        both: { ... },                // or man: { ... } and woman: { ... } when the words change with the person
        means: "To the station, please.",
        literally: "...",             // word for word, if that helps
        tip: "...",
        swaps: [                      // other words that fit into this line, if there are any
          { ar: "...", speak: "...", say: "al ma-{T|taa}AA{R|reh}", means: "to the airport" },
        ],
      },
    ],
  },
],
```

A version holds `say` (how to say it) and the real writing: `ar` and `speak` in Arabic, `jp`, `kana` and `romaji` in Japanese. `speak` is what
a voice reads. In Japanese it is only needed where a voice could get it wrong, such as ATM or a word with two readings. In place of `both`, a line that you say can have
`choices`: a list of answers, each with a `label` and its own `means`.

For a line you say, `man` and `woman` are the person you talk to. For a line you hear, they are you.

The practice of a scene comes by itself. So does the row on the page of the language. The picture is drawn in `js/pictures.js`, and a scene
without one simply has none.

## Add a letter or a group

The letters stand in groups, in the list `letterGroups` of the same file:

```js
{
  id: "throat",                       // its address. No group, letter or sound may have the same id as another
  title: "From the throat",
  why: "One or two sentences.",
  how: ["Step.", "Step."],            // counts for every letter in the group without steps of its own
  mistake: "...",                     // the same
  letters: [
    { id: "ain", letter: "...", name: "...", short: "The squeeze", how: ["Step."], mistake: "...", look: "...", word: { ... } },
  ],
},
```

- A letter needs `id`, `letter` and `name`, and steps (`how`), its own or those of its group. Everything else is only there when it helps.
  A letter with little to say gets a small card.
- In Arabic the app makes the four shapes by itself. A letter that has fewer says which: `shapes: ["alone", "end"]`, or `shapes: []` for none.
- In Japanese, `twin` is the letter of the other alphabet. `alphabets` names the two, so the learner can pick one to practice.
- `letters` is the list of all letters of all groups. A sound without a letter of its own goes into `sounds`.
- To underline letters in a pronunciation, write `{letters|id}`. The card needs a `short`, a `mistake` and steps. A letter that is underlined
  somewhere is also underlined on its tile: English does not have this sound. A letter that shares that sound with another card
  says so itself, with `strange: true`, like the rest of the Japanese R row.

## Add a number

`numbers` holds a `title`, a `why`, the `list` and some `tips`. One number is `{ n: "7", sign: "...", ar: "...", speak: "...", say: "..." }`,
or with `jp`, `kana` and `romaji` in Japanese. `n` is the figure, and `sign` is how it is written there.

`swaps`, `letterGroups`, `alphabets` and `numbers` can all be left out. The app then does not show that part.

Run `node --test` after every change. The tests hold the content to the rules: no numbers in a pronunciation, no accents, a card for every
underlined sound, a meaning for every line, and steps for every letter.

## What the practice does

- **A conversation.** The app plays the lines of the other person, and reads them aloud if there is a voice and the sound is on. What they mean
  is hidden until you ask. On your turn you see only the meaning. Say it, take a hint if you need one (the first word), then look, and say for
  yourself whether you had it. The lines with "Not yet" come once more at the end, only those.
- **The letters.** A round of eight: a big letter, you say its sound, then you look. "Not yet" comes back a few letters later. A round starts
  with what was "Not yet" last time, then the letters that are new, then the ones you have not seen for longest.
- **There is no score.** The phone remembers what you read, what you said to the end and which letters you saw, to suggest what is next.
  It stays on the phone.

## What is not there

- **No Arabic voice worth using yet.** The voices in phones are made for formal Arabic, so the Arabic sound starts off.
- **No recordings.** A real speaker sounds better than the voice of a phone, most of all in Syrian Arabic.
- **The app does not listen to you.** You say it out loud, and you decide whether it was right.
- **No streaks, points or reminders,** on purpose.

## The map

| Part | What it does |
| --- | --- |
| `index.html`, `style.css`, `pictures.css` | The page and its look, and the colors of the pictures. |
| `js/content/` | The lessons, one file per language. |
| `js/main.js` | Starts the app and shows the screen that the address asks for. |
| `js/screens/` | One file for each screen: `home`, `language`, `scene`, `practice` (a conversation), `letters`, `group`, `round` (practice of the letters), `numbers`, `sound`. |
| `js/parts.js`, `js/sheets.js` | What more than one screen shows: a pronunciation, a line, a letter card, and what opens over a page. |
| `js/line.js`, `js/languages.js` | How a line is read, which version of it counts, and the way into the content. |
| `js/progress.js` | Where the learner is, what comes next, and which letters a round asks. |
| `js/sound.js` | The voices. |
| `js/store.js`, `js/route.js` | What the phone remembers, and the address of each screen. |
| `js/fronts.js`, `js/pictures.js` | The drawings of the two shops and their signs, and the picture of each scene. |
| `js/texts.js`, `js/ui.js` | Every sentence that is not a lesson, and the small tools every screen uses. |
| `sw.js` | The copy for when there is no connection. A new file in `js/` also has to stand in its list. |
| `tools/` | Shows the app on your computer, and makes the icons. |
| `test/` | The tests. `test/lessons.mjs` holds two made up languages, one with everything and one with only the basics. |

A new name for the app goes in three places: `name` and `short_name` in `manifest.webmanifest`, the title in `index.html`, and `APP_NAME` in
`js/texts.js`. This file says it too.
