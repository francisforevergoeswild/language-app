// The small tools every screen is built with.
//
// Words only ever get on the page through el() and textContent. The one place that reads markup is
// drawing(), and it only gets the app's own drawings.

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (["value", "checked", "disabled", "className", "htmlFor"].includes(name)) node[name] = value;
    else node.setAttribute(name, value === true ? "" : value);
  }
  node.append(...present(children));
  return node;
}

// Leaves out what is not there, so a screen can write "sound && button".
export const present = (children) => children.flat(Infinity).filter((child) => child !== undefined && child !== null && child !== false && child !== "");

export function drawing(markup) {
  const frame = document.createElement("template");
  frame.innerHTML = markup;
  const node = frame.content.firstElementChild;
  node.setAttribute("aria-hidden", "true");
  return node;
}

const ICONS = {
  back: `<path d="m15 5-7 7 7 7"/>`,
  close: `<path d="m6 6 12 12M18 6 6 18"/>`,
  listen: `<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15 9.5q2.5 2.5 0 5M17.5 7q5 5 0 10"/>`,
  open: `<path d="m9 5 7 7-7 7"/>`,
};
export const icon = (name) => drawing(`<svg class="icon" viewBox="0 0 24 24" width="24" height="24">${ICONS[name]}</svg>`);

export const button = (text, onclick, { kind = "", ...props } = {}) =>
  el("button", { type: "button", className: `button ${kind}`.trim(), onclick, ...props }, text);

export const link = (text, address, { kind = "", ...props } = {}) =>
  el("a", { href: address, className: `button ${kind}`.trim(), ...props }, text);

// The heading of a screen. It takes the focus when the screen opens, so a screen reader starts there.
export const heading = (...words) => el("h1", { tabindex: "-1" }, ...words);

export const backButton = (app, text) => el("button", { type: "button", className: "back", onclick: app.back }, icon("back"), el("span", {}, text));

// Real writing. It says which language it is, so the right letters and the right voice are used.
export const writing = (language, text, { tag = "span", className = "" } = {}) =>
  el(tag, { lang: language.lang, dir: language.dir, className: `writing ${className}`.trim() }, text);

// An English sentence that may hold a few letters of another language, like "ض is the same trick with a d".
// Words that stand next to each other stay in one piece, or Arabic words would come out in the wrong order.
const OTHER_LETTERS = /([\u0600-\u06ff\u200d\u3041-\u30ff\u4e00-\u9fff]+(?: +[\u0600-\u06ff\u200d\u3041-\u30ff\u4e00-\u9fff]+)*)/;
export const sentence = (language, text) => text.split(OTHER_LETTERS).filter(Boolean)
  .map((piece) => (OTHER_LETTERS.test(piece) ? writing(language, piece) : piece));

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The page glides to a new line for a moment. Whatever opens over the page in that moment has to wait
// for the end of the glide, or it would remember a place half way and lead back to that.
const GLIDE = 1000;
let glide = null;
export function glideBy(far) {
  glide = { top: window.scrollY + far, until: Date.now() + GLIDE };
  window.scrollTo({ top: glide.top, behavior: calm() ? "auto" : "smooth" });
}
export function endGlide() {
  if (glide && Date.now() < glide.until) window.scrollTo({ top: glide.top, behavior: "instant" });
  glide = null;
}
// A finger or a wheel takes over.
export const dropGlide = () => { glide = null; };

// Scrolls just far enough that the whole of something new stands above the bar at the bottom. What is taller
// than the screen starts at the top.
export function bringIntoSight(item, bar) {
  const { top, bottom } = item.getBoundingClientRect();
  const floor = getComputedStyle(bar).position === "sticky" ? window.innerHeight - bar.offsetHeight : window.innerHeight;
  const far = Math.min(bottom + 16 - floor, top - 16);
  if (far > 0) glideBy(far);
}
