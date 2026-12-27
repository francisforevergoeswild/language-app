// Starts the app and shows the screen that the address asks for.

import { LANGUAGES } from "./languages.js";
import { above, readRoute } from "./route.js";
import { group } from "./screens/group.js";
import { home } from "./screens/home.js";
import { language } from "./screens/language.js";
import { letters } from "./screens/letters.js";
import { numbers } from "./screens/numbers.js";
import { practice } from "./screens/practice.js";
import { round } from "./screens/round.js";
import { scene } from "./screens/scene.js";
import { sound } from "./screens/sound.js";
import { closeSheets, openCard, openStuck, refreshSheets } from "./sheets.js";
import { createSound } from "./sound.js";
import { createStore } from "./store.js";
import { APP_NAME } from "./texts.js";
import { dropGlide } from "./ui.js";

const SCREENS = { group, home, language, letters, numbers, practice, round, scene, sound };
const root = document.getElementById("app");
const store = createStore(() => window.localStorage);

let screen = null;
const trail = []; // the addresses on the way here, each with the height it was left at

const app = {
  languages: LANGUAGES,
  store,
  sound: createSound({ speech: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance, store }),
  go: (address) => { location.hash = address; },
  // One step back, or up to the page above when the app was opened right here.
  back() {
    if (trail.length > 1) return history.back();
    trail.length = 0;
    location.replace(above(readRoute(location.hash, LANGUAGES)));
  },
  setPeople(which, value) {
    store.remember("people", { [which]: value });
    refresh();
  },
  openCard: (one, card, opener) => openCard(app, one, card, opener),
  openStuck: (one, opener) => openStuck(app, one, opener),
};

function refresh() {
  screen?.refresh?.();
  refreshSheets();
}

// The strip around the clock of the phone gets the color of the page.
function colorTheEdge() {
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--edge").trim();
}

function show() {
  closeSheets();
  app.sound.stop();
  const route = readRoute(location.hash, LANGUAGES);
  const goingBack = trail.length > 1 && trail.at(-2).address === location.hash;
  if (goingBack) trail.pop();
  else trail.push({ address: location.hash, height: 0 });

  screen = SCREENS[route.screen](app, route);
  document.documentElement.dataset.place = route.language?.id ?? "street";
  document.title = screen.title === APP_NAME ? APP_NAME : `${screen.title}, ${APP_NAME}`;
  colorTheEdge();
  root.replaceChildren(screen.node);
  dropGlide();
  window.scrollTo(0, goingBack ? trail.at(-1).height : 0);
  const arrived = !goingBack && screen.arrive?.();
  if (!arrived) root.querySelector("h1").focus({ preventScroll: true });
}

history.scrollRestoration = "manual";
// The height belongs to the page that is shown, and it has to be known before the next one comes.
addEventListener("scroll", () => { if (trail.length && trail.at(-1).address === location.hash) trail.at(-1).height = window.scrollY; }, { passive: true });
addEventListener("hashchange", show);
for (const hand of ["wheel", "touchmove"]) addEventListener(hand, dropGlide, { passive: true });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colorTheEdge);
document.addEventListener("visibilitychange", () => (document.hidden ? app.sound.stop() : app.sound.look())); // a voice may have been added in the settings
app.sound.onChange(refresh);
app.sound.start();
show();

// The copy for when there is no connection.
navigator.serviceWorker?.register("sw.js").catch(() => {});
