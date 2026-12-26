// Draws the app's icon and writes it as PNG files: a shop with an awning, half in a blue night and half
// in shutter green, and the shop itself is a speech bubble. The bars in it are beats, one of them loud.
//   node tools/make-icons.mjs
//
// It needs Node 22 or newer and Chrome (or Chromium, or Edge), which turns the drawing into pictures.
// It installs nothing and loads nothing. When the browser is not where it usually is:
//   node tools/make-icons.mjs --chrome /path/to/chrome
// The browser gets one small profile folder, the same one every time. To say where that is:
//   node tools/make-icons.mjs --profile /path/to/folder

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const ICONS = [
  { file: "icon-192.png", size: 192 },
  { file: "icon-512.png", size: 512 },
  { file: "apple-touch-icon.png", size: 180 },
  // Android cuts this one into a circle or another shape. Everything stays inside the middle 80 percent.
  { file: "icon-maskable-512.png", size: 512, small: 0.8 },
];

const stripes = Array.from({ length: 5 }, (_, i) => {
  const x = 76 + i * 72;
  return `<path d="M${x} 76h72v96a36 36 0 0 1-72 0z" fill="${i % 2 ? "#fff3c4" : "#ffc93c"}"/>`;
}).join("");
const beats = [40, 104, 40, 64, 40].map((high, i) => `<rect x="${148 + i * 47}" y="${302 - high / 2}" width="28" height="${high}" rx="12" fill="${i === 1 ? "#e8437a" : "#24357c"}"/>`).join("");

const pageFor = ({ small = 1 }) => `<!doctype html><style>html, body { margin: 0; } svg { display: block; width: 100vw; height: 100vh; }</style>
<svg viewBox="0 0 512 512"><path d="M0 0h256v512H0z" fill="#24357c"/><path d="M256 0h256v512H256z" fill="#17694f"/>
<g transform="translate(256 256) scale(${small}) translate(-256 -256)">
<path d="M100 150h312v212a34 34 0 0 1-34 34H234l-66 52v-52h-34a34 34 0 0 1-34-34z" fill="#ffffff"/>${beats}<path d="M76 76h360v96H76z" fill="#ffc93c"/>${stripes}</g></svg>`;

// ---------------------------------------------------------------- the browser

const { values: given } = parseArgs({ options: { chrome: { type: "string" }, profile: { type: "string" } } });
const { env } = process;
const program = given.chrome ?? [
  ...[env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean)
    .flatMap((folder) => ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"].map((name) => join(folder, name))),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((path) => existsSync(path));
if (!program) {
  console.error("No Chrome found. Say where it is: node tools/make-icons.mjs --chrome /path/to/chrome");
  process.exit(1);
}
const profile = resolve(given.profile ?? join(tmpdir(), "language-app-icons")); // Chrome wants the whole path
mkdirSync(profile, { recursive: true });

const browser = spawn(program, [
  "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check",
  "--disk-cache-size=1048576", "--disable-gpu-shader-disk-cache", "--disable-component-update", "--disable-background-networking",
  "--disable-sync", "--disable-extensions", "--hide-scrollbars", "--force-color-profile=srgb", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
const gone = new Promise((done) => { browser.once("exit", done); });
const tooLong = setTimeout(() => {
  console.error("The browser did not answer within a minute.");
  browser.kill();
  process.exit(1);
}, 60_000);

const address = await new Promise((done, failed) => {
  let said = "";
  browser.once("error", failed);
  browser.once("exit", () => failed(new Error(`The browser stopped: ${said}`)));
  browser.stderr.on("data", (text) => {
    said += text;
    const found = said.match(/DevTools listening on (ws:\S+)/);
    if (found) done(found[1]);
  });
});
const line = new WebSocket(address);
await new Promise((done, failed) => { line.onopen = done; line.onerror = failed; });
const waiting = new Map();
line.onmessage = ({ data }) => {
  const { id, result, error } = JSON.parse(data);
  if (!waiting.has(id)) return;
  const { done, failed } = waiting.get(id);
  waiting.delete(id);
  if (error) failed(new Error(error.message));
  else done(result);
};
let count = 0;
const ask = (method, params = {}, sessionId = undefined) => new Promise((done, failed) => {
  waiting.set(++count, { done, failed });
  line.send(JSON.stringify({ id: count, method, params, sessionId }));
});

const { targetId } = await ask("Target.createTarget", { url: "about:blank" });
const { sessionId } = await ask("Target.attachToTarget", { targetId, flatten: true });
const { frameTree } = await ask("Page.getFrameTree", {}, sessionId);
for (const icon of ICONS) {
  await ask("Emulation.setDeviceMetricsOverride", { width: icon.size, height: icon.size, deviceScaleFactor: 1, mobile: false }, sessionId);
  await ask("Page.setDocumentContent", { frameId: frameTree.frame.id, html: pageFor(icon) }, sessionId);
  await ask("Runtime.evaluate", { expression: "new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))", awaitPromise: true }, sessionId);
  const { data } = await ask("Page.captureScreenshot", { format: "png" }, sessionId);
  writeFileSync(new URL(`../icons/${icon.file}`, import.meta.url), Buffer.from(data, "base64"));
  console.log(`icons/${icon.file}`);
}
await ask("Browser.close").catch(() => {});
await gone;
clearTimeout(tooLong);
