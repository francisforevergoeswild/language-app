// The two shops on the first page, drawn in SVG: a convenience store at night, and a corner shop in
// Damascus. Both are made up. The colors are in style.css, so each shop has a light and a dark version.
//
// It is one moment in two places: when it is evening in Japan, it is still afternoon in Syria.

const box = (x, y, w, h, kind, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${kind}" ${more}/>`;
const dot = (x, y, r, kind) => `<circle cx="${x}" cy="${y}" r="${r}" class="${kind}"/>`;
const path = (d, kind, more = "") => `<path d="${d}" class="${kind}" ${more}/>`;
const many = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const n = (value) => Math.round(value * 10) / 10;
// Light that gets weaker towards its edge.
const light = (id, color) => `<radialGradient id="${id}"><stop offset="0.3" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

// ---------------------------------------------------------------- Japan, at night

const bottle = (x, y, kind, h = 13) => box(x, y + 3, 5, h - 3, kind, `rx="1.5"`) + box(x + 1.5, y, 2, 4, kind);

function nightSky() {
  const stars = [[26, 18, 1.1], [71, 40, 0.8], [118, 12, 0.9], [167, 34, 1.2], [214, 9, 0.8], [262, 30, 1], [302, 52, 0.8], [44, 62, 0.8], [233, 55, 0.9], [383, 60, 1]];
  return `<g class="k-stars">${stars.map(([x, y, r]) => dot(x, y, r, "k-star")).join("")}</g>`
    // The houses behind, a few windows still lit.
    + path("M0 150h34v-22l22-14 22 14v10h26v-26h40v18h30v-30l26-16 26 16v24h34v-14h46v22h30v-24h54v170H0z", "k-far")
    + [[12, 160], [50, 128], [290, 118], [346, 136], [366, 152], [378, 136]].map(([x, y]) => box(x, y, 6, 8, "k-window")).join("")
    // A pole and its wires.
    + path("M362 22Q190 72 0 34M362 32Q180 84 0 50M362 22q14 6 28 8M362 32q14 6 28 9", "k-wire")
    + box(359, 10, 5, 246, "k-pole") + box(346, 20, 31, 3.5, "k-pole") + box(349, 30, 25, 3.5, "k-pole") + box(365, 42, 11, 17, "k-pole", `rx="2"`);
}

function fridge(x) {
  const drinks = ["k-water", "k-tea", "k-water", "k-orange", "k-tea", "k-milk"];
  return box(x, 142, 98, 92, "k-fridge", `rx="2"`)
    + many(3, (door) => box(x + 4 + door * 31, 146, 28, 84, "k-cold"))
    + many(3, (door) => many(4, (row) => many(4, (i) => bottle(x + 6.5 + door * 31 + i * 6, 150 + row * 20, drinks[(door * 5 + row * 2 + i) % drinks.length], 15))
      + box(x + 4 + door * 31, 165.5 + row * 20, 28, 1.6, "k-fridge")));
}

function shelves(x) {
  const goods = ["k-red", "k-orange", "k-milk", "k-tea", "k-pink", "k-water"];
  return many(4, (row) => {
    const floor = 168 + row * 22;
    let at = x + 3;
    return many(8, (i) => {
      const [w, h] = [[9, 13], [11, 9], [7, 14], [10, 11]][(i + row) % 4];
      const drawn = at + w > x + 84 ? "" : box(at, floor - h, w, h, goods[(i * 5 + row * 3) % goods.length], `rx="1"`);
      at += w + 2;
      return drawn;
    }) + box(x, floor, 86, 3, "k-shelf");
  });
}

const door = (side, x) => `<g class="door door-${side}">${path(`M${x} 136h41v114h-41zM${x + 3} 139v108h35v-108z`, "k-frame")}${box(x + 3, 139, 35, 108, "k-doorglass")}`
  + `${box(side === "left" ? x + 32 : x + 5, 182, 3, 26, "k-handle", `rx="1.5"`)}${many(5, (i) => dot(x + 7 + i * 6.8, 196, 1.5, "k-dots"))}</g>`;

function store() {
  const x = 18;
  const w = 304;
  return path(`M${x + 8} 80h${w - 16}v-7h-${w - 16}z`, "k-roof")
    + box(x, 124, w, 128, "k-in")
    + many(3, (i) => box(x + 16 + i * 98, 130, 76, 3.5, "k-tube", `rx="1.7"`))
    + shelves(27) + fridge(217)
    // Behind the doors: the way in, and the till at its end.
    + box(131, 136, 76, 116, "k-hall") + path("M131 252l18-34h40l18 34z", "k-floor") + box(147, 196, 44, 24, "k-counter", `rx="1"`) + box(172, 184, 13, 12, "k-frame", `rx="1.5"`) + box(174, 186, 9, 6, "k-water")
    + door("left", 128) + door("right", 169)
    + [x, 120, 210, x + w - 4].map((at) => box(at, 124, 5, 128, "k-frame")).join("")
    // Two posters in the window: a rice ball and something hot.
    + box(32, 214, 26, 32, "k-poster", `rx="1.5"`) + path("M45 219l8.5 15q1 3-2 3h-13q-3 0-2-3z", "k-rice") + box(41, 230, 8, 7, "k-nori")
    + box(64, 214, 26, 32, "k-poster-b", `rx="1.5"`) + path("M69 229h16q0 10-8 10t-8-10z", "k-milk") + path("M74 225q-2-3 0-5M80 225q-2-3 0-5", "k-steam")
    + box(x, 248, w, 5, "k-frame")
    // The sign, a box of light over the whole front.
    + box(x - 6, 78, w + 12, 47, "k-sign", `rx="5"`) + box(x - 6, 117, w + 12, 4, "k-trim")
    + `<text x="${x + w / 2}" y="110" class="k-name" lang="ja" text-anchor="middle">日本語</text>`;
}

const vending = () => box(334, 170, 44, 82, "k-vend", `rx="3"`) + box(338, 175, 28, 47, "k-tube", `rx="1.5"`)
  + many(3, (row) => many(4, (i) => bottle(340 + i * 6.4, 177.5 + row * 15, ["k-water", "k-red", "k-tea", "k-orange"][(i + row * 2) % 4], 12)))
  + box(369, 178, 5, 12, "k-tube", `rx="1"`) + dot(371.5, 197, 1.8, "k-tube") + box(340, 231, 24, 11, "k-frame", `rx="1.5"`);

const umbrellas = () => path("M108 249l2-26M112 249l1-28M116 249l-1-25M110 223q-1-5 3-4M113 221q0-5 3-4", "k-umbrella") + box(104, 238, 15, 15, "k-frame", `rx="1.5"`);

function pavement() {
  return box(0, 252, 390, 38, "k-ground")
    + path("M22 252h296l22 18H0z", "k-spill")
    // The yellow stones with dots that lead people who cannot see.
    + box(0, 270, 390, 13, "k-guide") + many(44, (i) => dot(4.5 + i * 9, 273.6, 1.7, "k-guide-dot") + dot(4.5 + i * 9, 279.4, 1.7, "k-guide-dot"));
}

const konbini = () => `<svg viewBox="0 0 390 290" class="shop"><defs>${light("shine", "#ffe9a0")}</defs>${nightSky()}<ellipse cx="170" cy="170" rx="290" ry="170" fill="url(#shine)" class="k-glow"/>${store()}${pavement()}${umbrellas()}${vending()}</svg>`;

// ---------------------------------------------------------------- Damascus, in the afternoon

// Rows of stone, light and dark in turn, the way old houses there are built.
function wall(from, to) {
  const high = 22;
  const rows = Math.ceil((to - from) / high);
  return many(rows, (row) => {
    const y = from + row * high;
    const kind = ["d-stone", "d-stone-b", "d-stone", "d-stone-c"][row % 4];
    return box(-54, y, 450, high, kind) + many(9, (i) => box((row % 2 ? -28 : -54) + i * 54, y, 1.2, high, "d-joint")) + box(-54, y, 450, 1.2, "d-joint");
  });
}

// One tile: a star of eight points in cobalt on white, with turquoise in the corners.
const TILE = `<pattern id="tile" width="13" height="13" patternUnits="userSpaceOnUse">
  <rect width="13" height="13" class="d-white"/><rect x="3" y="3" width="7" height="7" class="d-cobalt"/><rect x="3" y="3" width="7" height="7" class="d-cobalt" transform="rotate(45 6.5 6.5)"/>
  <circle cx="6.5" cy="6.5" r="1.7" class="d-white"/><circle r="2.6" class="d-turquoise"/><circle cx="13" r="2.6" class="d-turquoise"/><circle cy="13" r="2.6" class="d-turquoise"/><circle cx="13" cy="13" r="2.6" class="d-turquoise"/>
</pattern>`;

const sign = (x, y, w, h) => `<g transform="translate(${x} ${y})">${box(-2, -2, w + 4, h + 4, "d-joint", `rx="2"`)}<rect width="${w}" height="${h}" fill="url(#tile)"/>`
  + `${box(11.5, 11.5, w - 23, h - 23, "d-turquoise")}${box(13, 13, w - 26, h - 26, "d-white")}`
  + `<text x="${w / 2}" y="${h / 2 + 6}" class="d-name" lang="ar" direction="rtl" text-anchor="middle">عربي شامي</text></g>`;

const ARCH = { x: 195, y: 158, wide: 104, high: 62 };

function arch() {
  const { x, y, wide, high } = ARCH;
  const at = (angle, out) => `${n(x - Math.cos(angle) * (wide + out))} ${n(y - Math.sin(angle) * (high + out))}`;
  const stones = 15;
  return many(stones, (i) => {
    const [a, b] = [(Math.PI * i) / stones, (Math.PI * (i + 1)) / stones];
    return path(`M${at(a, 0)}L${at(a, 22)}L${at(b, 22)}L${at(b, 0)}z`, i % 2 ? "d-basalt" : "d-stone-light");
  }) + many(6, (i) => box(x - wide - 22, y + i * 22, 22, 22, i % 2 ? "d-basalt" : "d-stone-light") + box(x + wide, y + i * 22, 22, 22, i % 2 ? "d-basalt" : "d-stone-light"));
}

function goods() {
  const kinds = ["d-cobalt", "d-mustard", "d-red", "d-turquoise", "d-white", "d-olive"];
  return many(3, (row) => {
    const floor = 152 + row * 27;
    const [from, to] = [[122, 268], [112, 278], [112, 278]][row];
    let at = from;
    return many(16, (i) => {
      const [w, h] = [[10, 15], [8, 18], [13, 12], [7, 17], [11, 14]][(i * 2 + row) % 5];
      const drawn = at + w > to ? "" : box(at, floor - h, w, h, kinds[(i * 5 + row * 2) % kinds.length], `rx="${i % 3 ? 1 : 3}"`) + box(at, floor - h * 0.62, w, h * 0.26, "d-label");
      at += w + 2.5;
      return drawn;
    }) + box(104, floor, 182, 3.5, "d-shelf");
  });
}

const crate = (x, kind, leaf) => many(4, (i) => dot(x + 9 + i * 13, 250, 7.2, kind)) + many(3, (i) => dot(x + 15.5 + i * 13, 243, 7.2, kind)) + dot(x + 22, 236.5, 7, kind) + dot(x + 35, 236.5, 7, kind)
  + (leaf ? path(`M${x + 22} 231q4-6 9-4q-3 6-9 4M${x + 40} 239q5-4 8-1q-4 4-8 1`, "d-leaf") : "")
  + path(`M${x} 250h57l-4 36h-49z`, "d-wood") + path(`M${x + 1} 261h55M${x + 2} 273h53`, "d-wood-line");

// A pack of water bottles, what the learner came for.
const water = (x, y) => many(4, (i) => box(x + 1 + i * 12, y + 5, 10, 27, "d-water", `rx="2.5"`) + box(x + 4 + i * 12, y, 4, 6, "d-cobalt", `rx="1"`) + box(x + 1 + i * 12, y + 14, 10, 7, "d-white"));

const sack = (x, kind) => path(`M${x + 4} 256Q${x + 22} 226 ${x + 40} 256z`, kind) + path(`M${x} 254q22 9 44 0q5 20-2 34h-40q-7-14-2-34z`, "d-sack") + path(`M${x} 254q22 9 44 0l1 6q-23 9-46 0z`, "d-sack-edge");

const shutter = (side, x) => `<g class="shutter shutter-${side}">${box(x, 152, 31, 134, "d-green")}${many(2, (part) => box(x + 4, 158 + part * 64, 23, 58, "d-green-dark", `rx="1"`)
  + many(8, (i) => box(x + 6, 161 + part * 64 + i * 6.8, 19, 3.6, "d-green-light")))}${dot(side === "left" ? x + 28 : x + 3, 219, 1.8, "d-brass")}</g>`;

// Jasmine over the wall. Damascus is known for it.
function jasmine() {
  const leaves = [[384, 6, 20], [366, 12, -30], [350, 8, 10], [334, 14, -20], [318, 7, 25], [378, 26, -15], [361, 30, 40], [343, 26, -35], [386, 44, 30], [370, 48, -20], [356, 46, 15], [384, 64, -30], [373, 70, 35], [387, 84, 10], [376, 92, -25], [385, 106, 20], [303, 12, -15], [380, 122, -40], [326, 24, 35]];
  const flowers = [[375, 16], [342, 18], [357, 38], [381, 54], [325, 14], [372, 60], [383, 96], [308, 5], [364, 20], [378, 112], [347, 34]];
  return path("M392 0Q370 40 384 130M392 8Q350 6 300 10M386 40Q360 20 340 30", "d-stem")
    + leaves.map(([x, y, turn]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" transform="rotate(${turn} ${x} ${y})" class="d-leaf"/>`).join("")
    + flowers.map(([x, y]) => many(5, (i) => dot(n(x + Math.sin(i * 1.257) * 3), n(y - Math.cos(i * 1.257) * 3), 2.1, "d-flower")) + dot(x, y, 1.2, "d-mustard")).join("");
}

const lantern = () => path("M12 104h30v6M42 110v8", "d-iron") + `<circle cx="42" cy="138" r="70" fill="url(#lamp)" class="d-lamp-glow"/>`
  + path("M35 124q7-10 14 0z", "d-brass") + path("M33 124h18l-3 24h-12z", "d-lamp") + path("M33 124h18l-3 24h-12zM39 124l1 24M45 124l-1 24", "d-iron") + box(36, 148, 12, 3, "d-brass");

// A low stool with a glass of tea on it.
const stool = () => box(343, 262, 38, 5, "d-wood", `rx="1.5"`) + path("M348 267l-3 20M376 267l3 20M347 277h30", "d-leg")
  + path("M356 246h12q-3 7 0 13h-12q3-6 0-13z", "d-tea") + box(353, 259, 18, 2.5, "d-white", `rx="1"`);

function dukkan() {
  const { x, y, wide, high } = ARCH;
  const inside = `M${x - wide} 288V${y}A${wide} ${high} 0 0 1 ${x + wide} ${y}V288z`;
  return `<svg viewBox="0 0 390 316" class="shop"><defs>${TILE}${light("lamp", "#ffd566")}<clipPath id="inside"><path d="${inside}"/></clipPath></defs>`
    + wall(0, 290) + sign(96, 9, 198, 60) + arch()
    + path(inside, "d-in")
    + `<g clip-path="url(#inside)"><ellipse cx="195" cy="140" rx="150" ry="130" fill="url(#lamp)" class="d-warm"/>${goods()}`
    + `${path("M160 288l14-54h42l14 54z", "d-path")}${box(112, 214, 166, 20, "d-counter")}${box(112, 212, 166, 4, "d-shelf")}`
    + `${path("M195 90v24", "d-iron")}${dot(195, 120, 7, "d-bulb")}</g>`
    + shutter("left", 91) + shutter("right", 268)
    + box(0, 286, 390, 30, "d-ground") + path("M0 298h390M44 286v12M118 286v12M196 286v12M270 286v12M344 286v12M14 298l-6 18M96 298l-5 18M180 298l-2 18M262 298l4 18M340 298l6 18", "d-ground-line")
    + sack(8, "d-sumac") + sack(50, "d-zaatar") + crate(113, "d-orange", true) + crate(221, "d-lemon", true) + water(286, 254)
    + lantern() + stool() + jasmine() + "</svg>";
}

export const FRONTS = { japanese: konbini, arabic: dukkan };

// Only the sign of each shop, for the top of its own page. The view leaves room for the way back.
const crop = (draw, view) => () => draw().replace(/viewBox="[^"]+" class="shop"/, `viewBox="${view}" class="sign" preserveAspectRatio="xMidYMid slice"`);
export const SIGNS = { japanese: crop(konbini, "0 21 390 128"), arabic: crop(dukkan, "-30 0 390 128") };

// What you step over on the way in: a row of tiles in Damascus, the yellow stones with dots in Japan.
// It runs along the top of every page of the language.
const DOTS = `<pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" class="k-guide"/><circle cx="6.5" cy="6.5" r="3" class="k-guide-dot"/></pattern>`;
const strip = (pattern, id) => () => `<svg class="strip" width="100%" height="13"><defs>${pattern}</defs><rect width="100%" height="13" fill="url(#${id})"/></svg>`;
export const STRIPS = { japanese: strip(DOTS, "dots"), arabic: strip(TILE, "tile") };

// An empty sign of each shop, for one big letter: a box of light in Japan, a plate with a frame of tiles in Damascus.
const lightBox = () => `<svg viewBox="0 0 221 221">${box(6, 6, 209, 209, "k-roof", `rx="16"`)}${box(12, 12, 197, 197, "k-sign", `rx="11"`)}${box(12, 186, 197, 8, "k-trim")}</svg>`;
const plate = () => `<svg viewBox="0 0 221 221"><defs>${TILE}</defs>${box(0, 0, 221, 221, "d-joint", `rx="3"`)}<rect x="1.5" y="1.5" width="218" height="218" fill="url(#tile)"/>`
  + `${box(24.5, 24.5, 172, 172, "d-turquoise")}${box(28, 28, 165, 165, "d-white")}</svg>`;
export const BOARDS = { japanese: lightBox, arabic: plate };
