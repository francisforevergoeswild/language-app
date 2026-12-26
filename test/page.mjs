// A pretend page, just big enough to build the screens of the app in Node and tap around in them.
// Not a test itself. What only a real browser can show (sizes, colors, scrolling) is not in here.

import { LANGUAGES } from "../js/languages.js";
import { createSound } from "../js/sound.js";
import { createStore } from "../js/store.js";

class Node {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.attributes = new Map();
    this.listeners = {};
    this.parent = null;
    this.classList = {
      names: new Set(),
      add: (name) => this.classList.names.add(name),
      remove: (name) => this.classList.names.delete(name),
      contains: (name) => this.classList.names.has(name),
      toggle: (name, on) => (on ? this.classList.add(name) : this.classList.remove(name)),
    };
  }
  get className() { return [...this.classList.names].join(" "); }
  set className(names) { this.classList.names = new Set(names.split(" ").filter(Boolean)); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(name, work) { (this.listeners[name] ??= []).push(work); }
  append(...more) {
    for (const child of more) {
      if (child instanceof Node) {
        child.remove();
        child.parent = this;
      }
      this.children.push(child instanceof Node ? child : String(child));
    }
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
    this.parent = null;
  }
  replaceChildren(...more) {
    this.children = [];
    this.append(...more);
  }
  get textContent() { return this.children.map((child) => (child instanceof Node ? child.textContent : child)).join(""); }
  set textContent(text) { this.children = text ? [String(text)] : []; }
  set innerHTML(markup) {
    const drawn = new Node("drawing");
    drawn.markup = markup;
    this.content = { firstElementChild: drawn };
  }
  // Everything below this one that fits.
  all(fits) {
    return this.children.flatMap((child) => (child instanceof Node ? [...(fits(child) ? [child] : []), ...child.all(fits)] : []));
  }
  one(fits) { return this.all(fits)[0]; }
  closest(names) {
    const tags = names.split(",").map((name) => name.trim());
    for (let node = this; node; node = node.parent) if (tags.includes(node.tag)) return node;
    return null;
  }
  fire(name, target = this) {
    for (let node = this; node; node = node.parent) {
      for (const work of node.listeners[name] ?? []) work({ target, currentTarget: node, preventDefault() {} });
    }
  }
  click() { this.fire("click"); }
  choose() {
    this.checked = true;
    this.fire("change");
  }
  focus() { document.activeElement = this; }
  scrollIntoView() {}
  getBoundingClientRect() { return { top: 0, bottom: 0 }; }
  showModal() { this.open = true; }
  close() {
    this.open = false;
    this.fire("close");
  }
}

export const has = (name) => (node) => node.classList.contains(name);
export const tag = (name) => (node) => node.tag === name;
export const says = (text) => (node) => ["button", "a"].includes(node.tag) && node.textContent === text;

export function openPage() {
  globalThis.document = { createElement: (name) => new Node(name), body: new Node("body"), activeElement: null };
  globalThis.window = { scrollY: 0, innerHeight: 800, scrollTo() {}, scrollBy() {} };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.getComputedStyle = () => ({ position: "static" });
}

export function memory(start = {}) {
  const kept = new Map(Object.entries(start));
  return { getItem: (name) => kept.get(name) ?? null, setItem: (name, value) => kept.set(name, String(value)) };
}

export const JAPANESE_VOICE = { name: "Kyoko", lang: "ja-JP", voiceURI: "kyoko", localService: true };
export const GOOGLE_VOICE = { name: "Google 日本語", lang: "ja-JP", voiceURI: "Google 日本語", localService: false };
export const ARABIC_VOICE = { name: "Majed", lang: "ar-SA", voiceURI: "majed", localService: true };
export const ENGLISH_VOICE = { name: "Samantha", lang: "en-US", voiceURI: "samantha", localService: true, default: true };

// Voices that only write down what they were asked to read.
export function pretendSpeech(voices) {
  const read = [];
  const ears = [];
  return {
    read,
    voices,
    speaking: false,
    pending: false,
    getVoices() { return this.voices; },
    addEventListener: (_, work) => ears.push(work),
    arrive(more) {
      this.voices = more;
      ears.forEach((work) => work());
    },
    speak(utterance) {
      this.speaking = true;
      read.push(utterance);
    },
    cancel() { this.speaking = false; },
  };
}
export class Utterance {
  constructor(text) { this.text = text; }
}

// What js/main.js gives to every screen, without the addresses and the scrolling.
export function pretendApp({ languages = LANGUAGES, voices = [], kept = memory() } = {}) {
  const speech = pretendSpeech(voices);
  const store = createStore(() => kept);
  const sound = createSound({ speech, Utterance, store, later: () => {} });
  sound.start();
  const app = {
    languages, store, sound, speech, opened: [],
    go() {}, back() {},
    setPeople(which, value) {
      store.remember("people", { [which]: value });
      app.screen?.refresh?.();
    },
    openCard: (language, card) => app.opened.push(card),
    openStuck: () => app.opened.push("stuck"),
    show(build, route) {
      app.screen = build(app, route);
      return app.screen.node;
    },
  };
  sound.onChange(() => app.screen?.refresh?.());
  return app;
}
