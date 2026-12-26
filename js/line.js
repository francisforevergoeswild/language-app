// One line of a conversation: which version of it counts, what is shown and what is read aloud.

// "people" holds two answers, each "man" or "woman": say is who I talk to, hear is how people talk to me.
export function versionOf(line, people) {
  if (line.both) return line.both;
  return line[line.who === "them" ? people.hear : people.say] ?? line.man ?? line.woman;
}

// The real writing.
export const writingOf = (version) => version.ar ?? version.jp;

// What a voice reads. Arabic has a line with vowel marks for that. In Japanese it is the real writing,
// and the simple letters where the line has a number, so no voice can choose another way to read it.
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
