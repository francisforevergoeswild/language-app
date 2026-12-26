# Language app

Learn to talk in real situations. Two directions so far: English to Japanese, and English to Arabic the way
people talk in Damascus.

It is a web app for the Home Screen of an iPhone or an Android phone. There is no store, no account and no
advertising, and nothing leaves the phone.

"Language app" is a working name.

## What it does

- **A conversation, one line at a time.** What you hear and what you say, from walking into a shop to walking out.
- **Every line is written the way an English speaker would say it.** Plain English letters, no numbers, no accents, no
  signs to learn first. CAPITALS are the loud part.
- **Underlined letters are sounds that English does not have.** A tap opens a card that shows how to make the sound.
- **Letters with their shapes,** how to make each one, and the common mistake.
- **Lines for when you are stuck,** one tap away from every line.
- **In Arabic, people change the words.** Two choices, who you are talking to and how people talk to you, pick the right version.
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
pronunciation is written. The first scene is `scene`. Put every further one into a list called `scenes`, next to it:

```js
scenes: [
  {
    id: "taxi",                       // part of its address, so do not change it later
    title: "The taxi",
    goal: "Get home and pay.",        // starts with a verb, because the app also says: You can now get home and pay.
    lines: [
      {
        who: "you",                   // or "them"
        before: "The taxi stops.",    // a small stage direction above the line, if there is one
        both: { ... },                // or man: { ... } and woman: { ... } when the words change with the person
        means: "Hello.",
        literally: "...",             // word for word, if that helps
        tip: "...",
      },
    ],
  },
],
```

A version holds `say` (how to say it) and the real writing: `ar` and `speak` in Arabic, `jp`, `kana` and `romaji` in Japanese. In place of
`both`, a line can have `choices`: a list of answers, each with a `label` and its own `means`.

For a line you say, `man` and `woman` are the person you talk to. For a line you hear, they are you.

## Add a letter

Add it to the list `letters` in the same file: `id`, `letter`, `name`, `short`, `how` (steps), `mistake`, and a `word`. In Arabic the app
makes the four shapes by itself. In Japanese, `twin` is the letter of the other alphabet. A sound without a letter of its own goes into `sounds`.
To underline letters in a pronunciation, write `{letters|id}`.

Run `node --test` after every change. The tests hold the content to the rules: no numbers, no accents, a card for every
underlined sound, a meaning for every line.

## What is not there

- **One scene and five letters per language.** This is the first piece.
- **No recordings.** A real speaker sounds better than the voice of a phone, most of all in Syrian Arabic.
- **No practice.** The app does not play the other person and does not listen to you.
- **No streaks, points or reminders,** on purpose.

## The map

| Part | What it does |
| --- | --- |
| `index.html`, `style.css` | The page and its look. |
| `js/content/` | The lessons, one file per language. |
| `js/main.js` | Starts the app and shows the screen that the address asks for. |
| `js/screens/` | One file for each screen. |
| `js/parts.js`, `js/sheets.js` | What more than one screen shows: a pronunciation, a line, a letter card, and what opens over a page. |
| `js/line.js`, `js/languages.js` | How a line is read, which version of it counts, and the way into the content. |
| `js/sound.js` | The voices. |
| `js/store.js`, `js/route.js` | What the phone remembers, and the address of each screen. |
| `js/fronts.js` | The drawings of the two shops. |
| `js/texts.js`, `js/ui.js` | Every sentence that is not a lesson, and the small tools every screen uses. |
| `sw.js` | The copy for when there is no connection. A new file in `js/` also has to stand in its list. |
| `tools/` | Shows the app on your computer, and makes the icons. |
| `test/` | The tests. |

A new name for the app goes in three places: `name` and `short_name` in `manifest.webmanifest`, the title in `index.html`, and `APP_NAME` in
`js/texts.js`. This file says it too.
