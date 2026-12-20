// Deny Everything: The Cat on the Keyboard
// Procedural 1024x1024 PNG, Node stdlib only (zlib). No dependencies, no network.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 4);
type C = [number, number, number];
const hex = (s: string): C => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
function blend(x: number, y: number, c: C, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = px[i] * (1 - a) + c[0] * a;
  px[i + 1] = px[i + 1] * (1 - a) + c[1] * a;
  px[i + 2] = px[i + 2] * (1 - a) + c[2] * a;
  px[i + 3] = 255;
}
// Anti-aliased fill from a signed-distance function (negative = inside).
function fillSDF(x0: number, y0: number, x1: number, y1: number, sdf: (x: number, y: number) => number, c: C, alpha = 1) {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++)
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) {
      const d = sdf(x + 0.5, y + 0.5);
      const a = Math.max(0, Math.min(1, 0.5 - d)) * alpha;
      if (a > 0) blend(x, y, c, a);
    }
}
const ell = (cx: number, cy: number, rx: number, ry: number) => (x: number, y: number) => {
  const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
  return (q - 1) * Math.min(rx, ry);
};
const rrect = (cx: number, cy: number, hw: number, hh: number, r: number) => (x: number, y: number) => {
  const qx = Math.abs(x - cx) - (hw - r), qy = Math.abs(y - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
function segDist(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}
const capsule = (ax: number, ay: number, bx: number, by: number, r: number) =>
  (x: number, y: number) => segDist(x, y, ax, ay, bx, by) - r;
function poly(pts: [number, number][], c: C, alpha = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  fillSDF(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2, (x, y) => {
    let inside = false, d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      d = Math.min(d, segDist(x, y, xi, yi, xj, yj));
    }
    return inside ? -d : d;
  }, c, alpha);
}
const E = (cx: number, cy: number, rx: number, ry: number, c: C, a = 1) =>
  fillSDF(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, ell(cx, cy, rx, ry), c, a);
const RR = (cx: number, cy: number, hw: number, hh: number, r: number, c: C, a = 1) =>
  fillSDF(cx - hw - 2, cy - hh - 2, cx + hw + 2, cy + hh + 2, rrect(cx, cy, hw, hh, r), c, a);
const CAP = (ax: number, ay: number, bx: number, by: number, r: number, c: C, a = 1) =>
  fillSDF(Math.min(ax, bx) - r - 2, Math.min(ay, by) - r - 2, Math.max(ax, bx) + r + 2, Math.max(ay, by) + r + 2,
    capsule(ax, ay, bx, by, r), c, a);
// Outline ring around an ellipse (for rim light / outlines)
function ring(cx: number, cy: number, rx: number, ry: number, wdt: number, c: C, a0: number, a1: number, alpha = 1) {
  fillSDF(cx - rx - wdt, cy - ry - wdt, cx + rx + wdt, cy + ry + wdt, (x, y) => {
    let ang = Math.atan2((y - cy) / ry, (x - cx) / rx);
    if (ang < a0) ang += Math.PI * 2;
    if (ang > a1) return 1e9;
    return Math.abs(ell(cx, cy, rx, ry)(x, y)) - wdt / 2;
  }, c, alpha);
}

// ---- 3x5 bitmap font for the gibberish on screen ----
const FONT: Record<string, string[]> = {
  a: ["010","101","111","101","101"], s: ["011","100","010","001","110"],
  d: ["110","101","101","101","110"], f: ["111","100","110","100","100"],
  g: ["011","100","101","101","011"], h: ["101","101","111","101","101"],
  j: ["001","001","001","101","010"], k: ["101","110","100","110","101"],
  l: ["100","100","100","100","111"], ";": ["010","010","000","010","100"],
  q: ["010","101","101","110","011"], w: ["101","101","101","111","101"],
  e: ["111","100","110","100","111"], r: ["110","101","110","101","101"],
  t: ["111","010","010","010","010"], y: ["101","101","010","010","010"],
  u: ["101","101","101","101","111"], i: ["111","010","010","010","111"],
  o: ["010","101","101","101","010"], p: ["110","101","110","100","100"],
  z: ["111","001","010","100","111"], x: ["101","101","010","101","101"],
  c: ["011","100","100","100","011"], v: ["101","101","101","101","010"],
  b: ["110","101","110","101","110"], n: ["101","111","111","101","101"],
  m: ["101","111","111","101","101"], "!": ["010","010","010","000","010"],
  " ": ["000","000","000","000","000"],
};
function text(str: string, x: number, y: number, s: number, c: C) {
  let cx = x;
  for (const ch of str.toLowerCase()) {
    const g = FONT[ch] || FONT[" "];
    for (let r = 0; r < 5; r++) for (let col = 0; col < 3; col++)
      if (g[r][col] === "1") RR(cx + col * s + s / 2, y + r * s + s / 2, s / 2, s / 2, s * 0.22, c);
    cx += 4 * s;
  }
}

// ---- palette ----
const navy = hex("#0b2233"), teal = hex("#123a4a"), glow = hex("#bfeef2"),
  screen = hex("#dff7f4"), ink = hex("#0e3a44"), frame = hex("#16232e"),
  orange = hex("#f59a2e"), orangeD = hex("#d97706"), stripe = hex("#b45309"),
  cream = hex("#fff3d6"), pink = hex("#f78fb0"), dark = hex("#2b1a10"),
  keyTop = hex("#e8eef2"), keySide = hex("#9fb4c0"), kbBase = hex("#1d2f3d"),
  cyan = hex("#67e8f9"), yellow = hex("#facc15");

// ---- room ----
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const t = y / H, v = Math.hypot(x - 512, y - 430) / 780;
  const c: C = [navy[0] + (teal[0] - navy[0]) * (1 - t), navy[1] + (teal[1] - navy[1]) * (1 - t),
    navy[2] + (teal[2] - navy[2]) * (1 - t)].map(n => n * (1 - 0.35 * Math.max(0, v - 0.55))) as C;
  blend(x, y, c);
}
E(512, 300, 520, 340, glow, 0.16); // screen glow wash
RR(512, 985, 512, 60, 0, hex("#081826")); // desk

// ---- monitor with gibberish ----
RR(512, 252, 448, 212, 26, frame);
RR(512, 252, 424, 188, 16, screen);
RR(512, 252, 424, 188, 16, glow, 0.25);
text("it was the keyboard", 150, 84, 7, hex("#c2410c"));
text("asdfghjkl;;;;", 140, 140, 12, ink);
text("qqqqwwww!!!!", 140, 228, 12, hex("#14606e"));
text("zzzz", 760, 228, 12, ink);
text("pppp;;;;", 140, 330, 11, hex("#14606e"));
text("xxxx", 770, 330, 11, ink);

// ---- tail curling in from the left ----
CAP(300, 800, 150, 760, 34, orangeD);
CAP(150, 760, 128, 640, 30, orange);
CAP(128, 640, 150, 560, 26, orange);
CAP(140, 600, 162, 585, 12, stripe);
CAP(132, 690, 156, 680, 12, stripe);

// ---- body ----
E(512, 680, 272, 262, orange);
E(512, 730, 180, 190, cream, 0.9); // chest/belly
for (const [x, y, dx] of [[300, 600, 60], [724, 600, -60], [285, 700, 55], [739, 700, -55]] as const)
  CAP(x, y, x + dx, y + 26, 13, stripe, 0.85);

// ---- ears, slightly back (tips kicked outward) ----
poly([[330, 300], [238, 118], [452, 196]], orangeD);
poly([[694, 300], [786, 118], [572, 196]], orangeD);
poly([[336, 272], [282, 168], [420, 210]], pink);
poly([[688, 272], [742, 168], [604, 210]], pink);

// ---- head ----
E(512, 402, 262, 228, orange);
for (const [x, len] of [[448, 58], [512, 72], [576, 58]] as const)
  CAP(x, 196, x, 196 + len, 12, stripe, 0.9);
CAP(300, 420, 356, 436, 11, stripe, 0.8);
CAP(724, 420, 668, 436, 11, stripe, 0.8);
ring(512, 402, 258, 224, 9, cyan, Math.PI * 1.05, Math.PI * 1.95, 0.55); // screen-glow rim

// ---- muzzle, nose, tight denying mouth ----
E(512, 522, 128, 82, cream);
poly([[484, 486], [540, 486], [512, 518]], hex("#e11d63"));
CAP(512, 518, 512, 540, 6, dark);
CAP(512, 540, 478, 532, 6, dark); // flat, tight, guilty mouth
CAP(512, 540, 546, 532, 6, dark);
for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
  CAP(512 + s * 70, 505 + i * 20, 512 + s * 235, 478 + i * 34, 4, cream, 0.85);

// ---- wide innocent eyes, glancing sideways (away from viewer) ----
for (const cx of [408, 616]) {
  E(cx, 392, 64, 76, hex("#ffffff"));
  ring(cx, 392, 62, 74, 7, dark, 0, Math.PI * 2);
  E(cx + 30, 372, 27, 38, dark);           // pupil pushed right + up: "who, me?"
  E(cx + 38, 356, 10, 13, hex("#ffffff")); // highlight
  CAP(cx - 52, 288, cx + 6, 272, 9, stripe); // raised innocent brow, arched
  CAP(cx + 6, 272, cx + 48, 284, 9, stripe);
}

// ---- keyboard (foreground, bottom third) ----
RR(512, 892, 472, 118, 30, kbBase);
RR(512, 884, 472, 112, 30, hex("#27435a"));
const rows: [number, string][] = [[812, "qwertyuiop"], [884, "asdfghjkl;"], [952, "zxcvbnm"]];
for (const [ry, letters] of rows) {
  const kw = 82, gap = 8, total = letters.length * kw + (letters.length - 1) * gap;
  let kx = 512 - total / 2;
  for (const ch of letters) {
    const pressed = ch === "f"; // the key under the planted paw
    RR(kx + kw / 2, ry + 5, kw / 2, 30, 10, keySide);
    RR(kx + kw / 2, ry + (pressed ? 6 : 0), kw / 2, 30, 10, pressed ? yellow : keyTop);
    text(ch, kx + kw / 2 - 9, ry - 15 + (pressed ? 6 : 0), 6, pressed ? hex("#92400e") : hex("#33566b"));
    kx += kw + gap;
  }
}

// ---- guilty sweat drop flying off the denial ----
poly([[196, 330], [168, 392], [224, 392]], cyan);
E(196, 396, 28, 26, cyan);
E(186, 388, 8, 12, hex("#ffffff"), 0.9);

// ---- planted paw, flat on the keys, pressing "f" down ----
CAP(430, 700, 392, 800, 52, orange);
E(386, 838, 86, 50, orange);           // paw spread flat over keycaps
for (const dx of [-54, -18, 18, 54]) E(386 + dx, 874, 20, 16, orange); // toe bumps over the key row
E(386, 848, 74, 36, hex("#fbbf24"));
for (const dx of [-36, 0, 36]) CAP(386 + dx, 862, 386 + dx, 884, 5, stripe); // toe separations
ring(386, 838, 84, 48, 6, orangeD, 0, Math.PI * 2, 0.8);

// ---- raised paw: "wasn't me / stop" ----
CAP(700, 660, 812, 566, 50, orange);
E(838, 522, 76, 84, orange);           // palm facing viewer
E(838, 530, 62, 70, cream);
E(838, 552, 30, 24, pink);             // main pad
for (const [dx, dy] of [[-44, -34], [-15, -50], [15, -50], [44, -34]] as const)
  E(838 + dx, 522 + dy, 14, 18, pink); // toe beans
ring(838, 522, 74, 82, 6, orangeD, 0, Math.PI * 2, 0.8);

// ---- PNG encode (filter 0 rows, zlib deflate) ----
const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0;
  Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
}
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`entry.png ${W}x${H} ${png.length} bytes -> ${join(outDir, "entry.png")}`);
