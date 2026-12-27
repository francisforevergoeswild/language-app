// The files of the app itself. It has to work from an address like https://name.example/repository/,
// so nothing may point to the root of the site, and nothing may come from another one.

import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileFor, homeAddresses, listenOn } from "../tools/serve.mjs";

const root = join(import.meta.dirname, "..");
const read = (name) => readFileSync(join(root, name), "utf8");
const manifest = JSON.parse(read("manifest.webmanifest"));
const all = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(root.length + 1).replaceAll("\\", "/"))
  .filter((name) => !name.startsWith(".git/")); // git's own notes are not part of the app
const texts = all.filter((name) => !name.endsWith(".png"));
const scripts = all.filter((name) => name.startsWith("js/"));
const css = read("style.css");
const sheets = [css, read("pictures.css")];

function pngSize(name) {
  const file = readFileSync(join(root, name));
  assert.equal(file.subarray(1, 4).toString("latin1"), "PNG");
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`;
}

test("the manifest makes a Home Screen app with relative paths", () => {
  assert.equal(manifest.display, "standalone");
  for (const name of ["start_url", "scope", "id"]) assert.equal(new URL(manifest[name], "https://name.example/repository/").href, "https://name.example/repository/");
  for (const icon of manifest.icons) assert.equal(pngSize(icon.src), icon.sizes);
  assert.equal(pngSize("icons/apple-touch-icon.png"), "180x180");
});

test("everything the page links to exists and is relative", () => {
  const links = [...read("index.html").matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, 6);
  for (const link of links) assert.ok(!/^(\/|[a-z]+:)/.test(link) && existsSync(join(root, link)), link);
  for (const name of scripts) {
    for (const [, from] of read(name).matchAll(/^import .* from "([^"]+)";/gm)) {
      assert.match(from, /^\.\.?\//, `${name} imports ${from}`);
      assert.ok(existsSync(join(root, name, "..", from)), `${name} imports ${from}`);
    }
  }
});

test("the list for offline and the files on disk are the same", () => {
  const kept = [.../const FILES = \[([^;]*)\];/.exec(read("sw.js"))[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(kept.toSorted(), ["./", "icons/icon-192.png", "manifest.webmanifest", "pictures.css", "style.css", ...scripts].toSorted());
});

test("the page allows nothing from anywhere else", () => {
  const page = read("index.html");
  const rule = /Content-Security-Policy" content="([^"]+)"/.exec(page)[1];
  assert.match(rule, /^default-src 'none';/);
  for (const part of rule.split(";").slice(1)) assert.match(part.trim(), /^[a-z]+-(?:src|uri|action) '(?:self|none)'$/, part);
  assert.ok(!/\sstyle="|\son[a-z]+="|<style/.test(page));
});

test("no address of another site in the code", () => {
  for (const name of texts.filter((one) => !one.startsWith("test/"))) {
    const found = (read(name).match(/(?:https?|wss?|ftp):\/\/[^\s"'`)]*|(?<=["'(])\/\/[a-z][^\s"']*/gi) ?? [])
      .filter((address) => !/^http:\/\/(localhost[:/]|\$\{card\.address\})/.test(address));
    assert.deepEqual(found, [], name);
  }
  for (const sheet of sheets) assert.ok(!/url\(\s*["']?(?!#)/.test(sheet), "the style sheets load nothing");
  for (const name of scripts) assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\(/.test(read(name)), `${name} asks for something`);
});

test("one place reads markup, and it only gets the app's own drawings", () => {
  for (const name of scripts) {
    const found = read(name).match(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|DOMParser|eval\(/g) ?? [];
    assert.deepEqual(found, name === "js/ui.js" ? ["innerHTML"] : [], name);
  }
});

test("the name of the app stands in three places, so a new name is easy", () => {
  const holds = ["index.html", "manifest.webmanifest", "sw.js", "style.css", "pictures.css", ...scripts].filter((name) => read(name).includes(manifest.name));
  assert.deepEqual(holds.toSorted(), ["index.html", "js/texts.js", "manifest.webmanifest"]);
  assert.equal(manifest.short_name, manifest.name);
  assert.ok(read("index.html").includes(`<title>${manifest.name}</title>`));
});

// ---------------------------------------------------------------- the words

test("no long dash in any file, and no two hyphens as one", () => {
  assert.ok(texts.length > 25);
  for (const name of texts) {
    const text = read(name);
    assert.ok(!/[\u2012-\u2015\u2e3a\u2e3b]/.test(text), `long dash in ${name}`);
    assert.ok(!/(?:^|\s)-{2}(?:\s|$)|[a-z]-{2}[a-z]/im.test(text), `two hyphens as a dash in ${name}`);
  }
});

test("nothing private in any file", () => {
  for (const name of texts) {
    const text = read(name);
    assert.ok(!/[A-Z]:[\\/]+Users|\/Users\/|\/home\/[a-z]/.test(text), `a path of a computer in ${name}`);
    assert.deepEqual(text.match(/(?<![\w/.+-])[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [], [], `an email address in ${name}`);
  }
});

test("no number letters or signs in the words around the lessons, and no tech words", async () => {
  const { T } = await import("../js/texts.js");
  const words = [];
  const walk = (value) => {
    if (typeof value === "string") words.push(value);
    else if (typeof value === "function") words.push(value("Name", "name"));
    else Object.values(value).forEach(walk);
  };
  walk(T);
  assert.ok(words.length > 50);
  for (const text of words) {
    assert.match(text, /^[A-Za-z .,:?]+$/, text);
    assert.ok(!/\b(cache|server|offline|browser|kana|romaji|hiragana|katakana|transliteration|streak|points)\b/i.test(text), text);
  }
});

// ---------------------------------------------------------------- can everybody read it?

function light(hex) {
  const part = (at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * part(1) + 0.7152 * part(3) + 0.0722 * part(5);
}
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const colors = (block) => Object.fromEntries([...block.matchAll(/--([a-z-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));

test("words are easy to read in both places, by day and by night", () => {
  for (const place of ["japanese", "arabic"]) {
    const papers = [...css.matchAll(new RegExp(`\\[data-place="${place}"\\] \\{([^}]*--page[^}]*)\\}`, "g"))].map((m) => colors(m[1]));
    assert.equal(papers.length, 2, `${place}: a day and a night`);
    for (const paper of papers) {
      for (const words of ["ink", "soft", "accent", "sound"]) {
        for (const under of ["page", "card", "you"]) assert.ok(contrast(paper[words], paper[under]) >= 4.5, `${place}: ${words} on ${under} is ${contrast(paper[words], paper[under]).toFixed(2)}`);
      }
      assert.ok(contrast(paper["on-accent"], paper.accent) >= 4.5, `${place}: words on a button`);
    }
  }
});

test("the white words on the first page are easy to read", () => {
  const streets = [...css.matchAll(/\.street, \.front, \.sign, \.strip, \.board \{([^}]+)\}/g)].map((m) => colors(m[1]));
  assert.equal(streets.length, 2);
  // The header has a little transparency, so it gets a bit more than the 4.5 it needs.
  for (const street of streets) {
    assert.ok(contrast("#ffffff", street.night) >= 7);
    for (const under of ["k-ground", "d-ground"]) assert.ok(contrast("#ffffff", street[under]) >= 4.5, `${under}: ${contrast("#ffffff", street[under])}`);
  }
});

test("system fonts only, and Arabic is never spaced out", () => {
  for (const sheet of sheets) assert.ok(!/@font-face|@import/.test(sheet));
  assert.match(css, /\[lang="ar"\] \{[^}]*letter-spacing: 0/);
});

// ---------------------------------------------------------------- the little server for this computer

test("the local server hands out files of the app and nothing else, and stays on this computer", () => {
  assert.equal(listenOn(), "localhost");
  assert.equal(fileFor("/"), join(root, "index.html"));
  assert.equal(fileFor("/js/main.js?x=1"), join(root, "js", "main.js"));
  for (const address of ["/../brief.md", "/..%2fbrief.md", "/%2e%2e/brief.md", "/..%5cbrief.md", "/.gitignore", "/js/../../brief.md", "/C:/x.js", "/%00.js", "/%", "/README.md", "/package.json"]) {
    assert.equal(fileFor(address), null, address);
  }
  const cards = { a: [{ family: "IPv4", internal: true, address: "127.0.0.1" }], b: [{ family: "IPv6", internal: false, address: "fe80::1" }, { family: "IPv4", internal: false, address: "192.0.2.7" }] };
  assert.deepEqual(homeAddresses(cards, 4173), ["http://192.0.2.7:4173/"]);
});
