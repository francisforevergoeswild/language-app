// One line of a conversation: which version of it counts, what is shown and what is read aloud.

// "people" holds two answers, each "man" or "woman": say is who I talk to, hear is how people talk to me.
export function versionOf(line, people) {
  if (line.both) return line.both;
  return line[line.who === "them" ? people.hear : people.say] ?? line.man ?? line.woman;
}

// The same for a line with several answers: the picked one, or the first.
export const answerOf = (line, people, picked) => (line.choices ? line.choices[picked] ?? line.choices[0] : versionOf(line, people));

// An answer has a meaning of its own. Everywhere else the line has it.
export const meansOf = (line, version) => version.means ?? line.means;

// The real writing.
export const writingOf = (version) => version.ar ?? version.jp;

// What a voice reads. Arabic has a line with vowel marks for that, and so has a Japanese word that is not in
// Japanese letters. Otherwise Japanese is read from the real writing, and from the simple letters where the
// line has a number, so no voice can choose another way to read it.
export const spokenOf = (version) => version.speak ?? (/[0-9]/.test(version.jp) ? version.kana : version.jp);

// Cuts a pronunciation into words, beats and pieces. A piece with a card is a sound English does not have:
//   "TFA{D|taa}-{d|taa}al" is one word with two beats, and the first beat is loud.
export function readSay(say) {
  return say.split(" ").filter(Boolean).map((word) => word.split("-").map((beat) => {
    const pieces = beat.split(/(\{[^{}]*\})/).filter(Boolean).map((piece) => {
      const marked = /^\{([^|{}]+)\|([a-z]+)\}$/.exec(piece);
      return marked ? { letters: marked[1], card: marked[2] } : { letters: piece };
    });
    const letters = pieces.map((piece) => piece.letters).join("");
    return { pieces, loud: /[A-Z]/.test(letters) && !/[a-z]/.test(letters) };
  }));
}

// A hint for somebody who wants to say a line without looking: the first word of it. When the line is one
// word, the first beat. When it is one beat, there is nothing to hint at.
export function hintOf(say) {
  const words = say.split(" ").filter(Boolean);
  const [first, ...more] = words.length > 1 ? words : words[0].split("-");
  return more.length ? first.replace(/[.,?]+$/, "") : "";
}
