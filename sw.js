// The service worker. It keeps a copy of the app, so it opens without a connection. When there is a
// connection, the newest version wins.

const HOME = new URL("./", self.location).href;
const SHELL = "language-app-shell";
const FILES = [
  "./", "style.css", "pictures.css", "manifest.webmanifest", "icons/icon-192.png",
  "js/main.js", "js/fronts.js", "js/languages.js", "js/line.js", "js/parts.js", "js/pictures.js", "js/progress.js", "js/route.js",
  "js/sheets.js", "js/sound.js", "js/store.js", "js/texts.js", "js/ui.js",
  "js/content/arabic.js", "js/content/japanese.js",
  "js/screens/group.js", "js/screens/home.js", "js/screens/language.js", "js/screens/letters.js", "js/screens/numbers.js",
  "js/screens/practice.js", "js/screens/round.js", "js/screens/scene.js", "js/screens/sound.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    // One missing file stops the install, so there is never half a copy. The browser tries again later.
    await Promise.all(FILES.map((name) => shell.add(new Request(new URL(name, HOME), { cache: "reload" }))));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const PATIENCE = 2500;
// A phone can show bars while nothing answers. The app loads in a few steps, so without this every
// step would wait again and the page would stay empty for a long time.
let silentUntil = 0;

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(HOME)) return;
  // The page itself is one file, whatever stands behind the "?".
  const name = request.mode === "navigate" ? HOME : request.url;
  let finished;
  event.waitUntil(new Promise((done) => { finished = done; })); // the worker stays awake until the new file is kept
  event.respondWith(newestOrKept(name, request.url, finished));
});

// The newest file when the connection gives it soon, the kept one when it does not.
async function newestOrKept(name, address, finished) {
  const kept = await caches.match(name, { cacheName: SHELL });
  if (kept && Date.now() < silentUntil) {
    finished();
    return kept;
  }
  const fresh = fetch(new Request(address, { cache: "no-cache" })).then(async (reply) => {
    if (reply.ok) await (await caches.open(SHELL)).put(name, reply.clone());
    return reply;
  });
  fresh.then(finished, finished);
  if (!kept) return fresh;
  return new Promise((done) => {
    const enough = setTimeout(() => {
      silentUntil = Date.now() + 4 * PATIENCE;
      done(kept);
    }, PATIENCE);
    fresh.then((reply) => (reply.ok ? reply : kept), () => kept).then((reply) => {
      clearTimeout(enough);
      done(reply);
    });
  });
}
