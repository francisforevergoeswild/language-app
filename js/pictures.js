// The small drawing of each scene: one clear subject, in the same flat shapes and the same light as the
// two shops in fronts.js. In Japan it is evening, in Damascus it is day. Everything is made up.
//
// A drawing is 160 by 120. In a list it is about as wide as a thumb. On top of a scene it is a wide banner that
// cuts off the top and the bottom, so what matters stays between 30 and 90 from the top.
//
// Every color is a class in pictures.css, by day and by night. A new drawing goes into PICTURES under
// "language/scene". An id in a drawing carries its name, like p-ja-train, because several stand on one page.

const box = (x, y, w, h, kind, round) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${round ? ` rx="${round}"` : ""} class="p-${kind}"/>`;
const dot = (x, y, r, kind) => `<circle cx="${x}" cy="${y}" r="${r}" class="p-${kind}"/>`;
const oval = (x, y, rx, ry, kind) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="p-${kind}"/>`;
const path = (d, kind) => `<path d="${d}" class="p-${kind}"/>`;
const line = (d, kind, width = 1.6) => `<path d="${d}" stroke-width="${width}" class="p-line p-${kind}"/>`;
const many = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const put = (x, y, inside, { turn = 0, flip = false } = {}) => `<g transform="translate(${x} ${y})${flip ? " scale(-1 1)" : ""}${turn ? ` rotate(${turn})` : ""}">${inside}</g>`;
const picture = (...parts) => `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" class="p-picture">${parts.join("")}</svg>`;

// The sky behind everything, and light that gets weaker towards its edge.
const sky = (id, place) => `<defs><linearGradient id="${id}-sky" x2="0" y2="1"><stop class="p-${place}-high"/><stop offset="${place === "day" ? 0.45 : 0.85}" class="p-${place}-low"/></linearGradient></defs><rect width="160" height="120" fill="url(#${id}-sky)"/>`;
const shine = (id, x, y, r) => `<defs><radialGradient id="${id}-shine"><stop offset="0.12" class="p-shine"/><stop offset="1" class="p-shine p-gone"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-shine)"/>`;

// ---------------------------------------------------------------- people

// Somebody standing, seen from the side and without a face. They look to the right, their feet are at 0 0.
const HAIR = {
  short: "M-7.9-63A7.9 7.9 0 0 1 6.9-68Q3-66.3-.6-67Q-1.6-62.8-4-61Q-5.4-59.6-6.8-60.4Q-7.8-61.4-7.9-63z",
  long: "M-8.3-63A8.3 8.3 0 0 1 7-68.6Q3-66.3 0-67.5Q-1.8-62-2-54.5Q-6-52-9.6-54.6Q-8.6-59-8.3-63z",
};
const person = ({ coat, sleeve, legs, skin, hair = "short", scarf, hem = -25, bow = 0, arm, hand }) =>
  many(2, (i) => box(-6.4 + i * 6.8, -30, 6, 28, legs, 1) + path(`M${-6.8 + i * 6.8} 0q0-4 3-4h1.5q4 1 4.4 4z`, "shoe"))
  + `<g${bow ? ` transform="rotate(${bow} 0 -28)"` : ""}>${box(-2.8, -60, 5.6, 9, skin)}`
  + path(`M-9 ${hem}L-10.5-46Q-10.5-54-3-54H3Q10.5-54 10.5-46L9 ${hem}z`, coat)
  + (scarf ? dot(0, -64, 8.6, scarf) + path("M-8-60Q-1-52 7-58L9.5-50Q0-43-11-49z", scarf) + oval(3, -63.6, 4.9, 6, skin) : dot(0, -64, 7.6, skin) + path(HAIR[hair], "hair"))
  + `${line(arm, sleeve, 5.4)}${dot(...hand, 2.9, skin)}</g>`;

// ---------------------------------------------------------------- Japan, in the evening

const HOUSES = "M0 120V54h15v-10h20v14h11V42l11-8 11 8v18h15V46h22v13h9V40h19v16h12V46h15v74z";
const far = (...lit) => path(HOUSES, "far") + lit.map(([x, y]) => box(x, y, 4, 5, "lit")).join("");
const stars = (...at) => at.map(([x, y, r = 0.9]) => dot(x, y, r, "star")).join("");
const steam = (x, y) => line(`M${x} ${y}q-3-4 0-8t0-8`, "steam", 2);

function goods(from, to, floor, turn) {
  const kinds = ["red", "tea", "orange", "milk", "pink", "water"];
  let at = from;
  return many(9, (i) => {
    const [w, h] = [[8, 13], [10, 9], [7, 14], [9, 11]][(i + turn) % 4];
    const drawn = at + w > to ? "" : box(at, floor - h, w, h, kinds[(i * 5 + turn * 2) % 6], 1);
    at += w + 1.6;
    return drawn;
  }) + box(from - 3, floor, to - from + 6, 3, "shelf");
}

const bottle = (x, y, w, h, kind, label, cap) => box(x + w * 0.31, y, w * 0.38, h * 0.13, cap, 0.8)
  + path(`M${x + w * 0.34} ${y + h * 0.13}h${w * 0.32}q${w * 0.02} ${h * 0.08} ${w * 0.34} ${h * 0.17}V${y + h - 2}q0 2-2 2h${4 - w}q-2 0-2-2V${y + h * 0.3}q${w * 0.32}-${h * 0.09} ${w * 0.34}-${h * 0.17}z`, kind)
  + box(x, y + h * 0.42, w, h * 0.28, label);

// The till, the water and a rice ball. It is night outside.
const convenienceStore = () => picture(
  box(0, 0, 160, 120, "inside"), box(10, 4, 46, 3, "tube", 1.5),
  goods(8, 58, 28, 0), goods(8, 58, 48, 1), goods(8, 58, 68, 3),
  box(106, 0, 54, 78, "night-low"), path("M106 78V54h11V44h15v13h8V48h11v-8h9v38z", "far"), box(121, 49, 4, 5, "lit"), box(143, 53, 4, 5, "lit"), box(103, 0, 5, 78, "frame"),
  box(66, 66, 34, 11, "frame", 2), box(80, 58, 6, 10, "frame"), box(64, 36, 38, 24, "frame", 3), box(67, 39, 32, 18, "screen", 1), box(70, 43, 15, 3, "frame", 1), box(70, 49, 10, 3, "trim", 1), box(88, 43, 8, 9, "tube", 1),
  bottle(112, 40, 13, 37, "water", "tube", "cobalt"),
  path("M139 52q3 0 4.6 2.8l9 16.4q3 5.8-3.6 5.8h-20q-6.6 0-3.6-5.8l9-16.4q1.6-2.8 4.6-2.8z", "tube"), path("M132 64h14v13h-14z", "nori"),
  box(0, 77, 160, 43, "counter"), box(0, 77, 160, 5, "counter-high"), box(0, 87, 160, 3, "trim"),
  box(20, 97, 120, 23, "frame", 2), many(9, (i) => box(25 + i * 12.6, [102, 105, 101][i % 3], 9.6, 19, ["orange", "pink", "tea", "water", "red"][(i * 2) % 5], 1)),
);

// Two people under a street lamp. One of them bows a little.
const meetingJapan = () => picture(
  sky("p-ja-meeting", "night"), stars([20, 14], [47, 25], [104, 10], [139, 21, 1.1], [66, 9], [126, 34]), far([6, 62], [22, 50], [92, 52], [118, 47], [150, 53]),
  shine("p-ja-meeting", 80, 36, 62),
  box(0, 102, 160, 18, "ground"), oval(80, 111, 66, 8, "spill"),
  box(78, 40, 4, 68, "pole"), box(74, 105, 12, 4, "pole", 1), box(75, 41, 10, 4, "pole", 1), path("M72 42l-2-10q0-1 1-1h18q1 0 1 1l-2 10z", "lamp"), path("M68 32l5-5h14l5 5z", "pole"),
  put(46, 113, person({ coat: "mustard", sleeve: "mustard-low", legs: "navy", skin: "skin", hair: "long", bow: 14, arm: "M-1-47L-1.5-36L4-28", hand: [4.5, -27] })),
  put(116, 113, person({ coat: "red", sleeve: "red-low", legs: "stone-blue", skin: "skin-b", bow: 5, arm: "M-1-47L-1-36L2-27", hand: [2.3, -26] }), { flip: true }),
);

// A crossing, a sign and the small police box on the corner, the best place to ask the way.
const way = () => picture(
  sky("p-ja-way", "night"), stars([18, 12], [52, 18], [95, 9, 1.1], [147, 16]), far([4, 60], [22, 50], [60, 44], [150, 52]),
  shine("p-ja-way", 106, 62, 58),
  box(0, 78, 160, 42, "ground"), box(0, 76, 160, 5, "curb"),
  box(74, 38, 66, 39, "tube"), box(69, 34, 76, 5, "pole", 1), box(74, 39, 66, 14, "navy"),
  `<text x="107" y="50.5" text-anchor="middle" lang="ja" class="p-koban p-inside">交番</text>`,
  box(79, 57, 22, 14, "lamp", 1), box(89, 57, 1.6, 14, "frame"), box(106, 56, 16, 21, "lamp"), box(113, 56, 1.6, 21, "frame"), box(126, 57, 9, 12, "water", 1),
  dot(130, 35, 7, "red-glow"), dot(130, 34, 4, "red"),
  many(5, (i) => path(`M${52 + i * 12} 83h8L${49 + i * 19} 120h-14z`, "stripe")),
  box(37, 32, 4, 49, "pole"), box(14, 33, 46, 19, "sign-blue", 2), path("M20 40.5h24v-5l11 7.5-11 7.5v-5h-24z", "tube"),
  box(30, 56, 11, 19, "pole", 1.5), dot(35.5, 61, 3, "red-low"), dot(35.5, 69.5, 3.2, "go"),
);

// A ramen stall: the curtain, the bowl and a red paper lantern.
const eatingJapan = () => picture(
  sky("p-ja-eating", "night"), stars([12, 16], [149, 12, 1.1], [140, 30]), far([4, 62], [150, 54], [143, 64]),
  shine("p-ja-eating", 80, 62, 74),
  box(32, 24, 96, 66, "stall"), box(24, 14, 112, 11, "wood-low", 2), box(28, 24, 5, 96, "wood-low"), box(127, 24, 5, 96, "wood-low"),
  many(4, (i) => box(33.5 + i * 23.5, 25, 22.5, 26, "red") + `<text x="${44.7 + i * 23.5}" y="44" text-anchor="middle" lang="ja" class="p-noren p-tube">${"ラーメン"[i]}</text>`), box(30, 24, 100, 3, "wood"),
  // The bowl, with noodles, half an egg, a leaf of nori and a slice of fish cake.
  `<g transform="translate(80 88) scale(1.14) translate(-80 -88)">`,
  line("M90 64l19-9M91 67l20-7", "wood-high", 1.8), path("M57 67q2-8 13-8 5-3 14-1 16-1 19 9z", "noodle"), line("M61 64q4-4 9-1M76 61q5-3 9 1M92 63q4-1 6 2", "mustard", 1.3),
  path("M82 55l10-1 1 13H83z", "nori"), dot(69, 63, 6.2, "tube"), dot(69, 63, 3.4, "orange"),
  path("M54 65h52q-1 15-14 20H68Q55 80 54 65z", "tube"), path("M54 65h52l-.8 5.5H54.8z", "red"), box(68, 84, 24, 4, "tube"), "</g>",
  box(115, 68, 7, 19, "soy", 1.5), box(116.5, 64, 4, 5, "red", 1), box(37, 72, 10, 15, "cobalt", 1), line("M40 72l-2-11M44 72l1-12", "wood", 1.6),
  box(22, 87, 116, 7, "wood"), box(32, 94, 96, 26, "wood-low"), many(3, (i) => box(43 + i * 29, 104, 17, 4, "red", 2) + box(50 + i * 29, 108, 3, 12, "pole")),
  line("M14 25v14M8 25h20", "pole", 2), oval(14, 50, 9.5, 12, "red"), line("M5 46h18M4.5 51h19M5.5 56h17", "red-low", 1), box(9, 37, 10, 3.5, "pole", 1), box(9, 60, 10, 3.5, "pole", 1),
);

// The doors are open. Behind the yellow stones with dots is where you wait.
const train = () => picture(
  sky("p-ja-train", "night"), stars([122, 22, 1.1], [70, 24], [30, 27]), path("M108 120V41h23v17h14V48h15v72z", "far"), box(138, 63, 4, 5, "lit"), box(152, 54, 4, 5, "lit"), box(152, 70, 4, 5, "lit"),
  box(0, 8, 160, 7, "pole"), many(3, (i) => box(14 + i * 50, 15, 30, 3, "lamp", 1.5)), line("M0 34H160", "pole", 1.2), line("M44 42l8-4-8-4h12", "pole", 1.5),
  path("M-4 42H104Q124 42 129 60L133 78V88H-4z", "train"), path("M-4 42H104Q111 42 116 45H-4z", "train-low"),
  many(2, (i) => box(-6 + i * 58, 50, 22, 15, "lamp", 2)), path("M108 50h4q8 1 11 15h-15z", "screen"),
  path("M-4 70H131.2L132 74H-4z", "trim"),
  many(2, (i) => box(22 + i * 58, 47, 24, 41, "train-low", 1) + box(26 + i * 58, 49, 16, 39, "inside") + box(32 + i * 58, 49, 4, 39, "warm")),
  dot(128, 77, 2.6, "lamp"),
  box(0, 86, 160, 34, "platform"), box(0, 84, 160, 2, "tube"), box(0, 87.5, 160, 9, "guide"), many(23, (i) => dot(3.5 + i * 7, 90, 1.2, "guide-dot") + dot(3.5 + i * 7, 94, 1.2, "guide-dot")),
  box(145, 15, 3, 71, "pole"), dot(146.5, 44, 9, "pole"), dot(146.5, 44, 7.2, "tube"), line("M146.5 39v5l3.5 2.5", "navy", 1.5),
);

// There is a ring around the Saturday they talk about, and a message.
const plansJapan = () => picture(
  sky("p-ja-plans", "night"), path("M0 84V58h16V46h18v14h10V40h16v44zM92 84V54h14V42h18v12h12V46h24v38z", "far"),
  [[5, 64], [22, 52], [22, 62], [49, 48], [111, 48], [97, 60], [141, 52], [150, 62], [141, 66]].map(([x, y]) => box(x, y, 4, 5, "lit")).join(""),
  box(0, 0, 160, 5, "frame"), box(84, 0, 4, 84, "frame"),
  shine("p-ja-plans", 116, 34, 50), line("M116 0v24", "pole", 1.5), path("M103 34q2-11 13-11t13 11z", "mustard"), box(110, 34, 12, 3, "lamp", 1.5),
  path("M24 84l6-44h48l6 44z", "pole"), box(24, 40, 56, 44, "tube", 2), path("M24 52V42q0-2 2-2h52q2 0 2 2v10z", "trim"), many(4, (i) => box(31.5 + i * 12.5, 36, 3, 8, "frame", 1.5)),
  many(4, (row) => many(7, (day) => (row === 3 && day > 3 ? "" : box(28 + day * 7.1, 55.5 + row * 7, 4.8, 4.6, day === 0 ? "red" : day === 6 ? "cobalt" : "day", 0.8)))),
  `<circle cx="73" cy="71.8" r="5.2" stroke-width="2.2" class="p-line p-red"/>`,
  put(99.5, 85, box(-12, -42, 24, 42, "tube", 3.5) + box(-9.8, -38, 19.6, 33, "navy", 1.5) + box(-7.5, -34, 12, 6, "tube", 2.5) + box(-4.5, -25.5, 12, 6, "mustard", 2.5) + box(-7.5, -17, 9, 6, "tube", 2.5), { turn: -9 }),
  steam(137, 64), path("M126 66h22v10q0 8-7 8h-8q-7 0-7-8z", "tube"), line("M148 69q6 0 5 5t-6 4", "tube", 2.2), box(128, 66, 18, 2.5, "coffee"),
  box(0, 84, 160, 13, "wood"), box(0, 84, 160, 3.5, "wood-high"), box(0, 97, 160, 23, "wood-low"),
);

// A pharmacy with its green cross. The sign says medicine.
const pharmacyJapan = () => picture(
  sky("p-ja-pharmacy", "night"), stars([128, 12], [150, 22, 1.1], [60, 10], [22, 16]), far([146, 60], [152, 76], [142, 74]),
  box(0, 101, 160, 19, "ground"), path("M10 101h96l10 14H0z", "spill"),
  `<g transform="translate(0 3)">`, shine("p-ja-pharmacy", 129, 46, 38),
  box(8, 46, 100, 52, "inside"), box(12, 25, 92, 5, "pole"),
  goods(14, 40, 66, 0), goods(14, 40, 84, 2), goods(80, 102, 66, 1), goods(80, 102, 84, 3),
  box(44, 53, 32, 45, "screen"), box(59, 53, 2, 45, "frame"), box(56, 72, 2, 9, "frame", 1), box(62, 72, 2, 9, "frame", 1),
  box(42, 50, 3, 48, "frame"), box(75, 50, 3, 48, "frame"), box(8, 50, 3, 48, "frame"), box(105, 50, 3, 48, "frame"), box(8, 95, 100, 3, "frame"),
  box(110, 44, 8, 3.5, "pole"), box(4, 29, 108, 22, "tube", 3), box(4, 45.8, 108, 2.4, "medicine"), `<text x="58" y="43.6" text-anchor="middle" lang="ja" class="p-kusuri p-medicine">薬</text>`,
  box(115, 31.5, 29, 29, "tube", 4), path("M125.5 35.5h8v6.5h6.5v8h-6.5v6.5h-8v-6.5h-6.5v-8h6.5z", "medicine"), "</g>",
);

// ---------------------------------------------------------------- Damascus, by day

// Rows of stone, light and dark in turn, the way old houses there are built.
const wall = (from, to, high = 13) => box(0, from, 160, to - from, "stone-b") + many(Math.ceil((to - from) / high), (row) => {
  const y = from + row * high;
  return box(0, y, 160, high + 0.5, ["stone", "stone-b", "stone", "stone-c"][row % 4]) + many(6, (i) => box((row % 2 ? 14 : 0) + i * 29, y, 0.9, high, "joint")) + box(0, y, 160, 0.9, "joint");
});

const round = (value) => Math.round(value * 10) / 10;
// An arch of light and dark stones over a door.
const arch = (x, y, wide, high, thick, stones = 9) => many(stones, (i) => {
  const at = (step, out) => `${round(x - Math.cos((Math.PI * step) / stones) * (wide + out))} ${round(y - Math.sin((Math.PI * step) / stones) * (high + out))}`;
  return path(`M${at(i, 0)}L${at(i, thick)}L${at(i + 1, thick)}L${at(i + 1, 0)}z`, i % 2 ? "basalt" : "stone-light");
});
const sides = (x, y, wide, thick, count, high = 11) => many(count, (i) => many(2, (side) => box(side ? x + wide : x - wide - thick, y + i * high, thick, high, i % 2 ? "basalt" : "stone-light")));

const leaf = (x, y, turn, size = 6) => `<ellipse cx="${x}" cy="${y}" rx="${size}" ry="${size / 2}" transform="rotate(${turn} ${x} ${y})" class="p-leaf"/>`;
const flower = (x, y) => many(5, (i) => dot(round(x + Math.sin(i * 1.257) * 2.2), round(y - Math.cos(i * 1.257) * 2.2), 1.7, "flower")) + dot(x, y, 1, "mustard");

// A small glass, narrow in the middle, the way tea comes everywhere there.
const tea = (x, y) => path(`M${x - 6} ${y - 21}h12q-1.5 6-2.4 10 .6 6 1.8 9h-10.8q1.2-3 1.8-9-.9-4-2.4-10z`, "glass") + path(`M${x - 5.3} ${y - 17.5}h10.6q-1 4-1.7 6.5 .6 5 1.5 8h-10.2q.9-3 1.5-8-.7-2.5-1.7-6.5z`, "tea-red") + box(x - 9, y - 2.5, 18, 2.5, "white", 1.2);

const shutter = (x, y, w, h) => box(x, y, w, h, "green") + many(Math.floor((h - 4) / 5), (i) => box(x + 2.5, y + 3.5 + i * 5, w - 5, 2.6, "green-high"));

// Water, what the learner came for. The old scale is still in use.
const cornerShop = () => picture(
  box(0, 0, 160, 120, "dark"), shine("p-ar-shop", 80, 26, 96),
  many(3, (row) => many(9, (i) => {
    const [w, h] = [[9, 12], [8, 15], [11, 10], [7, 14]][(i + row) % 4];
    const kind = ["mustard", "cobalt", "red-warm", "turquoise", "olive", "white"][(i * 5 + row * 2) % 6];
    return box(18 + i * 14, 23 + row * 21 - h, w, h, kind, 1) + box(18 + i * 14, 23 + row * 21 - h * 0.62, w, h * 0.28, "label");
  }) + box(14, 23 + row * 21, 132, 3, "wood")),
  shutter(0, 0, 15, 84), shutter(145, 0, 15, 84),
  many(4, (i) => bottle(45 + i * 16.5, 40, 15, 44, "water-day", "white", "cobalt") + box(45 + i * 16.5, 62, 15, 4, "turquoise")),
  many(3, (i) => dot(21.5 + i * 7.5, 80, 5, "orange")) + many(2, (i) => dot(25.2 + i * 7.5, 72.5, 5, "orange")), path("M27 68q2-5 7-4-1 4-7 4z", "leaf"),
  `<g transform="translate(-2.8 0)">`, box(123, 80, 16, 4, "brass", 1), box(130, 54, 2.5, 27, "brass"), line("M118 57h26", "brass", 2.2), line("M118 57l-4 12M118 57l4 12M144 57l-4 9M144 57l4 9", "brass", 0.8), path("M112 69h12q-1 5-6 5t-6-5z", "brass"), path("M138 66h12q-1 5-6 5t-6-5z", "brass"), "</g>",
  box(0, 84, 160, 36, "wood"), box(0, 83, 160, 4, "wood-high"), line("M0 98h160M0 110h160M40 87v11M104 87v11M72 98v12M136 98v12", "wood-low", 1.4),
);

// In front of the house. A hand on the heart says more than a handshake.
const meetingSyria = () => picture(
  wall(0, 104), box(0, 104, 160, 16, "street"), line("M0 111h160M30 104v7M84 104v7M132 104v7M56 111l-3 9M110 111l3 9", "street-low", 1.2),
  sides(80, 50, 15, 8, 5, 10.8), arch(80, 50, 15, 14, 8), path("M65 104V50A15 14 0 0 1 95 50V104z", "green"), path("M68 104V51A12 11 0 0 1 79 40.5V104zM81 104V40.5A12 11 0 0 1 92 51V104z", "green-high"), dot(77, 74, 1.6, "brass"), dot(83, 74, 1.6, "brass"),
  line("M160 6Q138 14 146 74M160 20Q132 8 104 14M160 2Q140 2 122 24", "stem", 1.6),
  [[152, 8, 20], [140, 14, -30], [128, 12, 15], [116, 14, -15], [106, 15, 10], [150, 22, 40], [138, 26, -20], [147, 36, 60], [154, 30, -30], [142, 46, 70], [152, 48, 20], [146, 60, 100], [154, 64, -20], [144, 72, 60], [156, 12, 60], [122, 22, 40], [132, 20, 60]].map((one) => leaf(...one, 7)).join(""),
  [[146, 16], [131, 15], [112, 12], [153, 39], [143, 32], [148, 54], [124, 26], [155, 56], [145, 68], [139, 7]].map((one) => flower(...one)).join(""),
  put(44, 113, person({ coat: "cobalt", sleeve: "cobalt-low", legs: "basalt", skin: "skin-b", arm: "M-3-47L-5.5-37L4-42.5", hand: [5.5, -43] })),
  put(116, 113, person({ coat: "turquoise", sleeve: "turquoise-low", legs: "basalt", skin: "skin", scarf: "rose", hem: -12, arm: "M-3-46L-5.5-36.5L4-41.5", hand: [5.5, -42] }), { flip: true }),
);

// A yellow taxi, and Mount Qasioun over the roofs.
const taxi = () => picture(
  sky("p-ar-taxi", "day"), path("M0 60V34Q26 20 58 28T112 18Q138 14 160 26V60z", "hill"),
  box(0, 40, 34, 40, "stone"), box(34, 32, 40, 48, "stone-b"), box(74, 38, 36, 42, "stone"), box(110, 28, 50, 52, "stone-c"), box(32, 30, 44, 3, "stone-light"), box(108, 26, 52, 3, "stone-light"), box(0, 38, 34, 3, "stone-light"), box(74, 36, 34, 3, "stone-light"),
  shutter(8, 46, 12, 15), shutter(42, 37, 11, 15), shutter(57, 37, 11, 15), shutter(118, 34, 12, 16), shutter(138, 34, 12, 16),
  box(0, 78, 160, 42, "road"), box(0, 75, 160, 5, "curb-day"), many(4, (i) => box(6 + i * 44, 102, 24, 3.5, "stone-light")),
  oval(80, 91, 62, 3.5, "road-low"),
  box(73, 37.5, 17, 6, "white", 1.5), box(71, 42, 21, 3, "basalt", 1),
  path("M20 82V69q0-6 8-7l20-2 10-13q2-3 6-3h35q4 0 7 3l13 14 18 2q8 1 8 9v10z", "taxi"),
  path("M56 60l7-10q1-1.5 3-1.5h13V60zM83 48.5h15q2 0 3.5 1.5l9.5 10H83z", "glass-dark"), path("M69 48.5h5l-7 11.5h-5z", "glass-high"), path("M89 48.5h5l-7 11.5h-4v-4z", "glass-high"),
  line("M81 48v32M50 62q-2 8 3 18M113 62v18", "taxi-low", 1.2), box(20, 74, 125, 3, "taxi-low"), box(72, 65, 6, 2, "taxi-low", 1), box(104, 65, 6, 2, "taxi-low", 1),
  box(138, 66, 7, 5, "white", 2), box(20, 66, 5, 6, "red-warm", 1.5), box(16, 79, 20, 4, "basalt", 2), box(130, 79, 18, 4, "basalt", 2),
  [48, 118].map((x) => path(`M${x - 10.5} 82a10.5 10.5 0 0 1 21 0z`, "taxi-low") + dot(x, 82, 9, "tire") + dot(x, 82, 4.2, "glass-high")).join(""),
);

// Bread to eat with, small plates to share, and tea.
const plate = (x, y, rx, inside, rim = "cobalt") => oval(x, y + 1.8, rx, rx * 0.48, "cloth-low") + oval(x, y, rx, rx * 0.48, "white") + oval(x, y, rx * 0.84, rx * 0.39, rim) + oval(x, y, rx * 0.74, rx * 0.34, inside);
const eatingSyria = () => picture(
  wall(0, 44), box(0, 26, 160, 13, "white"), many(13, (i) => path(`M${6.5 + i * 13 - 6.5} 32.5l6.5-6 6.5 6-6.5 6z`, i % 2 ? "turquoise" : "cobalt") + dot(6.5 + i * 13, 32.5, 1.8, "white")),
  box(0, 42, 160, 78, "cloth"), box(0, 42, 160, 2.5, "cloth-low"),
  plate(26, 55, 14, "white", "turquoise"), [[19, 55, "red-warm"], [24, 52.5, "leaf"], [29, 55.5, "red-warm"], [32, 53, "olive"], [25, 57, "leaf"]].map(([x, y, kind]) => dot(x, y, 2.6, kind)).join(""),
  // The bread, folded and in a pile.
  `<g transform="translate(4 -1)">`, oval(48, 80, 33, 14, "cloth-low"), oval(48, 77, 32, 13.5, "bread-low"), oval(47, 73, 31, 13, "bread"), path("M18 69Q22 55 50 56 76 58 77 70 50 62 18 69z", "bread-high"),
  [[34, 74, 4, 1.8], [52, 78, 5, 2], [64, 72, 3.5, 1.5], [44, 68, 3, 1.3], [40, 80, 3, 1.2]].map((one) => oval(...one, "bread-low")).join(""), "</g>",
  plate(104, 58, 20, "hummus"), line("M95 58q3-5 9-4.5t9 4q-2 4-8 4", "olive-oil", 2.2), dot(104, 58, 1.8, "red-warm"),
  plate(106, 82, 19, "white", "turquoise"), many(3, (i) => put(99.5 + i * 7, 81.5, box(-2.6, -6, 5.2, 12, "kebab", 2.6) + box(-2.6, -2.2, 5.2, 1.1, "soy") + box(-2.6, 1.4, 5.2, 1.1, "soy"), { turn: 24 })), dot(93.5, 82, 1.9, "leaf"), dot(119, 81, 1.9, "leaf"),
  `<g transform="translate(144 85) scale(1.45)">${tea(0, 0)}</g>`,
  box(0, 105, 160, 9, "white"), many(16, (i) => path(`M${i * 10.7} 109.5l5.3-3.5 5.3 3.5-5.3 3.5z`, i % 2 ? "cobalt" : "cloth")),
);

// The courtyard of a house in the old city: the fountain in the middle, coffee for the guest.
const visit = () => picture(
  wall(0, 78, 9), sides(56, 48, 24, 7, 3, 10), arch(56, 48, 24, 20, 7, 11), path("M32 78V48A24 20 0 0 1 80 48V78z", "dark"), box(35, 66, 42, 12, "red-warm", 2), many(3, (i) => box(37 + i * 13.5, 58, 11.5, 10, ["cobalt", "mustard", "cobalt"][i], 2)),
  box(0, 76, 160, 44, "floor"), many(8, (i) => path(`M${8 + i * 22} 104l9-7 9 7-9 7z`, i % 2 ? "basalt" : "rose-stone")),
  // The orange tree.
  box(145, 40, 5, 42, "wood-low"), [[146, 22, 20], [130, 29, 13], [160, 32, 14], [144, 37, 13]].map(([x, y, r]) => dot(x, y, r, "leaf")).join(""), [[137, 24], [152, 20], [156, 34], [129, 33], [144, 38], [146, 10]].map(([x, y]) => dot(x, y, 3, "orange")).join(""),
  // The fountain.
  oval(56, 91, 28, 4, "joint"),
  line("M56 66q-2-14-12-12t-9 12M56 66q2-14 12-12t9 12M56 66V46", "spring", 2.2), oval(56, 68, 27, 6, "stone-light"), oval(56, 67.5, 22, 4, "water-day"),
  path("M29 68h54l-5 23H34z", "stone-light"), path("M29 68q27 11 54 0l-1 5q-26 10-52 0z", "stone-c"), many(4, (i) => path(`M${40 + i * 10.7} 77l4.5 5-4.5 5-4.5-5z`, i % 2 ? "turquoise" : "cobalt")),
  // The pot with the long handle, and two small cups.
  oval(124, 90, 30, 7, "brass-low"), oval(124, 88, 30, 6.5, "brass"), path("M114 62h20l-3 6q7 5 6 14-.5 6-6 6h-14q-5.5 0-6-6-1-9 6-14z", "copper"), path("M124 62h10l6-3.5-8.5 13.5h-7z", "copper"), box(113, 60, 22, 3, "copper-low", 1), line("M115 66L95 57", "wood-low", 3.4), path("M117 70q-4 5-3 11", "copper"),
  many(2, (i) => path(`M${100 + i * 40} 80h10q0 8-5 8t-5-8z`, "white") + box(100 + i * 40, 82, 10, 1.8, "cobalt")),
);

// On the balcony, two glasses of tea and a message.
const plansSyria = () => picture(
  sky("p-ar-plans", "day"), dot(126, 24, 9, "sun"), path("M0 62V40Q34 24 70 34T160 30V62z", "hill"),
  box(0, 52, 30, 56, "stone-b"), box(30, 58, 34, 50, "stone"), box(96, 56, 26, 52, "stone-c"), box(122, 48, 38, 60, "stone"), box(64, 62, 32, 46, "stone-b"), path("M70 62a10 9 0 0 1 20 0z", "turquoise"), box(8, 58, 6, 8, "green"), box(18, 58, 6, 8, "green"), box(130, 54, 6, 8, "green"), box(143, 54, 6, 8, "green"),
  // The railing.
  box(0, 66, 160, 3, "iron"), many(14, (i) => box(3 + i * 12, 68, 1.8, 40, "iron")), many(13, (i) => `<circle cx="${9.9 + i * 12}" cy="76" r="4.2" stroke-width="1.4" class="p-line p-iron"/>`),
  box(0, 106, 160, 14, "floor"),
  // Flowers on the railing.
  path("M4 84h24l-3 25H7z", "terracotta"), box(2, 80, 28, 5, "terracotta-low", 1), [[8, 74, 40], [16, 70, -80], [24, 74, -30], [12, 66, 60], [21, 64, -50]].map((one) => leaf(...one, 7)).join(""), [[9, 65], [17, 60], [25, 67], [15, 72], [23, 75]].map(([x, y]) => dot(x, y, 3.2, "red-warm")).join(""),
  box(75, 90, 10, 30, "iron"),
  put(77, 87, box(-14, -49, 28, 49, "navy", 4) + box(-11.5, -45, 23, 40, "white", 1.5) + box(-9, -41, 14, 7, "turquoise", 3) + box(-5, -31, 14, 7, "mustard", 3) + box(-9, -21, 11, 7, "turquoise", 3), { turn: 8 }),
  tea(48, 87), tea(102, 87), path("M45 68q-2-6 2-8 3 3 1 8z", "leaf"), path("M102 68q-1-7 3-8 3 4 0 8z", "leaf"),
  box(34, 87, 92, 5, "wood", 2),
);

// The sign says pharmacy. The crescent is green, like on every pharmacy there.
const pharmacySyria = () => picture(
  wall(0, 100), shine("p-ar-pharmacy", 26, 48, 34), box(0, 100, 160, 20, "street"), line("M0 108h160M40 100v8M100 100v8M70 108l-2 12M130 108l3 12", "street-low", 1.2),
  box(50, 52, 102, 48, "inside"), [54, 65, 76, 120, 130.3, 140.6].map((x, i) => many(2, (row) => {
    const high = [11, 8, 13, 9][(i + row * 3) % 4];
    return box(x, 71 + row * 17 - high, 8.5, high, ["white", "turquoise", "medicine", "pink", "cobalt"][(i * 2 + row) % 5], 1);
  })).join(""),
  box(52, 71, 40, 2.5, "wood"), box(52, 88, 40, 2.5, "wood"), box(114, 71, 36, 2.5, "wood"), box(114, 88, 36, 2.5, "wood"),
  box(90, 54, 26, 46, "screen"), box(111, 74, 2, 9, "green", 1), box(88, 52, 3, 48, "green"), box(115, 52, 3, 48, "green"), box(48, 52, 4, 48, "green"), box(150, 52, 4, 48, "green"), box(48, 97, 106, 3, "green"),
  box(46, 30, 110, 23, "medicine", 2), box(48.5, 32.5, 105, 18, "white", 1), `<text x="101" y="46.5" text-anchor="middle" lang="ar" direction="rtl" class="p-saydaliyye p-medicine">صيدلية</text>`,
  box(36, 36, 12, 3, "iron"), dot(26, 48, 17, "medicine"), dot(26, 48, 14.8, "white"), path("M30 37.5A11 11 0 1 0 30 58.5 8.8 8.8 0 1 1 30 37.5z", "medicine"),
);

const PICTURES = {
  "japanese/convenience-store": convenienceStore, "japanese/meeting": meetingJapan, "japanese/way": way, "japanese/eating": eatingJapan,
  "japanese/train": train, "japanese/plans": plansJapan, "japanese/pharmacy": pharmacyJapan,
  "arabic/corner-shop": cornerShop, "arabic/meeting": meetingSyria, "arabic/taxi": taxi, "arabic/eating": eatingSyria,
  "arabic/visit": visit, "arabic/plans": plansSyria, "arabic/pharmacy": pharmacySyria,
};

export const pictureOf = (language, scene) => PICTURES[`${language.id}/${scene.id}`]?.() ?? "";
