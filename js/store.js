// What this phone remembers. Everything sits under one name in the browser's own memory, and it
// never leaves the phone. When that memory is blocked, the app works until it is closed.

const NAME = "language-app";

const FRESH = {
  people: { say: "man", hear: "man" }, // who I talk to, and how people talk to me
  sound: {}, // per language: true or false once the learner decided, nothing before that
  voices: {}, // per language: the address of the voice the learner picked
  places: {}, // per scene: how many lines are open, and which answers were picked
  finished: {}, // scenes that were read to the end
  practiced: {}, // scenes the learner said to the end, every line of them
  letters: {}, // per language and alphabet: when a letter was practiced, and whether it was "Not yet"
  alphabet: {}, // per language: which alphabet to practice
  seenHowTo: {}, // per language: "How to read this" was open once
};

const isGroup = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// Takes only what fits, so an old or broken memory never stops the app.
function tidy(kept) {
  const state = structuredClone(FRESH);
  if (!isGroup(kept)) return state;
  for (const name of Object.keys(FRESH)) if (isGroup(kept[name])) Object.assign(state[name], kept[name]);
  for (const name of ["say", "hear"]) if (!["man", "woman"].includes(state.people[name])) state.people[name] = "man";
  return state;
}

// "open" gives the browser's memory. It is a function, because just asking for it can fail.
export function createStore(open) {
  let memory = null;
  let state = structuredClone(FRESH);
  try {
    memory = open();
    state = tidy(JSON.parse(memory.getItem(NAME)));
  } catch {
    // Nothing kept yet, or the memory is blocked. Start fresh.
  }
  return {
    get state() {
      return state;
    },
    // remember("sound", { arabic: true }) changes one thing and leaves the rest of that group alone.
    remember(group, changes) {
      state = { ...state, [group]: { ...state[group], ...changes } };
      try {
        memory.setItem(NAME, JSON.stringify(state));
      } catch {
        // Not kept, but it counts until the app is closed.
      }
    },
    // Where the learner is in a scene that has "all" lines.
    placeIn(key, all) {
      const { open: lines, picks } = isGroup(state.places[key]) ? state.places[key] : {};
      return {
        open: Number.isInteger(lines) ? Math.min(Math.max(lines, 1), all) : 1,
        picks: isGroup(picks) ? picks : {},
      };
    },
    // What is known about the letters of one alphabet, by the id of the letter.
    lettersIn(key) {
      const kept = isGroup(state.letters[key]) ? state.letters[key] : {};
      return Object.fromEntries(Object.entries(kept).filter(([, one]) => isGroup(one)));
    },
  };
}
