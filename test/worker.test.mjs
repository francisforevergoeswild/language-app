// The service worker, run in a pretend browser: the newest version online, the kept one offline.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

const code = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const HOME = "https://name.example/app/";

function worker({ fetchFn = async () => new Response("new"), missing = "" } = {}) {
  const listeners = {};
  const kept = new Map();
  const waited = []; // how often somebody had to wait until the patience was over
  const shell = {
    add: async (request) => {
      if (missing && request.url.endsWith(missing)) throw new TypeError("not there");
      kept.set(request.url, new Response("kept"));
    },
    put: async (name, reply) => { kept.set(name.url ?? name, reply); },
  };
  const self = {
    location: new URL("sw.js", HOME),
    addEventListener: (name, work) => { listeners[name] = work; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  class PageRequest extends Request {
    constructor(address, { cache, ...options } = {}) { super(address, options); }
  }
  const caches = { open: async () => shell, match: async (name) => kept.get(name)?.clone() };
  runInContext(code, createContext({ self, caches, fetch: fetchFn, Request: PageRequest, URL, Date, Promise, clearTimeout, setTimeout: (work, ms) => setTimeout(() => { waited.push(ms); work(); }, ms / 100) }));
  const fire = async (name, event, onReply = () => {}) => {
    const waits = [];
    let reply;
    listeners[name]({ waitUntil: (work) => waits.push(work), respondWith: (work) => { reply = work; onReply(work); }, ...event });
    const answered = reply && await reply;
    await Promise.all(waits);
    return answered;
  };
  return { fire, kept, waited };
}
const get = (address, more = {}) => ({ request: { method: "GET", url: address, mode: "cors", ...more } });

test("the newest file when there is a connection, the kept one when there is none", async () => {
  const online = worker();
  await online.fire("install", {});
  assert.equal(await (await online.fire("fetch", get(`${HOME}style.css`))).text(), "new");
  assert.equal(await online.kept.get(`${HOME}style.css`).clone().text(), "new", "and it is kept for later");
  const offline = worker({ fetchFn: async () => { throw new TypeError("offline"); } });
  await offline.fire("install", {});
  assert.equal(await (await offline.fire("fetch", get(`${HOME}style.css`))).text(), "kept");
  assert.equal(await (await offline.fire("fetch", get(`${HOME}?from=home`, { mode: "navigate" }))).text(), "kept", "the page opens whatever stands behind the ?");
});

test("half a copy is never kept: one missing file stops the install", async () => {
  await assert.rejects(worker({ missing: "arabic.js" }).fire("install", {}));
});

test("a very slow connection and a broken site do not keep the app from opening", async () => {
  const slow = worker({ fetchFn: () => new Promise((done) => setTimeout(done, 200, new Response("late"))) });
  await slow.fire("install", {});
  assert.equal(await (await slow.fire("fetch", get(`${HOME}style.css`))).text(), "kept");
  const broken = worker({ fetchFn: async () => new Response("gone", { status: 503 }) });
  await broken.fire("install", {});
  assert.equal(await (await broken.fire("fetch", get(`${HOME}style.css`))).text(), "kept");
});

test("a silent connection costs the patience once, not once for every file", async () => {
  const silent = worker({ fetchFn: () => new Promise((done) => setTimeout(done, 1000, new Response("very late"))) });
  await silent.fire("install", {});
  const answer = (name) => new Promise((done) => {
    silent.fire("fetch", get(`${HOME}${name}`), (reply) => reply.then(async (one) => done(await one.text())));
  });
  for (const name of ["", "js/main.js", "js/ui.js"]) assert.equal(await answer(name), "kept");
  assert.equal(silent.waited.length, 1);
});

test("the worker touches nothing outside the app", async () => {
  const { fire } = worker();
  assert.equal(await fire("fetch", get("https://name.example/something-else/")), undefined);
  assert.equal(await fire("fetch", get(HOME, { method: "POST" })), undefined);
});
