"use strict";
function makeMoon() {
const pad = 3, size = Math.ceil((R * 2 + pad * 2) * dpr);
const c = document.createElement("canvas"); c.width = c.height = size;
const g = c.getContext("2d"); g.scale(dpr, dpr);
const cx = R + pad, cy = R + pad;
let gr = g.createRadialGradient(cx - R * .32, cy - R * .36, R * .08, cx, cy, R);
gr.addColorStop(0, "#fffdf1"); gr.addColorStop(.55, "#f5e9c6"); gr.addColorStop(1, "#dccb9c");
g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
[[-.36, -.3, .17], [.26, -.46, .09], [.42, .1, .2], [-.1, .26, .12], [-.52, .2, .07], [.1, .62, .14], [-.32, .64, .08], [.56, -.22, .06], [-.05, -.62, .07]].forEach(([x, y, r]) => {
g.fillStyle = "rgba(168,148,108,.2)";
g.beginPath(); g.arc(cx + x * R, cy + y * R, r * R, 0, TAU); g.fill();
g.strokeStyle = "rgba(255,255,244,.28)"; g.lineWidth = Math.max(1, R * .012);
g.beginPath(); g.arc(cx + x * R, cy + y * R, r * R, .2, 1.9); g.stroke();
});
gr = g.createRadialGradient(cx, cy, R * .7, cx, cy, R);
gr.addColorStop(0, "rgba(120,96,60,0)"); gr.addColorStop(1, "rgba(120,96,60,.3)");
g.fillStyle = gr; g.fillRect(0, 0, R * 2 + pad * 2, R * 2 + pad * 2);
g.restore();
moonSprite = { c, pad };
}
function makeCloud() {
const c = document.createElement("canvas"); c.width = 320; c.height = 120;
const g = c.getContext("2d");
[[70, 72, 48], [125, 56, 58], [185, 64, 52], [245, 74, 40], [150, 82, 60]].forEach(([x, y, r]) => {
const gr = g.createRadialGradient(x, y, 0, x, y, r);
gr.addColorStop(0, "rgba(206,210,255,.5)"); gr.addColorStop(1, "rgba(206,210,255,0)");
g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
});
cloudSprite = c;
}
function layout() {
const r = stage.getBoundingClientRect();
W = r.width; H = r.height;
dpr = Math.min(window.devicePixelRatio || 1, 2);
cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
R = W * .36; mx = W / 2; myF = H * .66; my = myF; hF = W * .3; cell = 2 * R / N;
boy.spread = girl.spread = .035 * hF / R;
makeMoon(); makeCloud();
stars = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
const dx = i + .5 - N / 2, dy = j + .5 - N / 2;
if (dx * dx + dy * dy > (N / 2 - .4) * (N / 2 - .4)) continue;
const o = (j * N + i) * 4, big = Math.pow(rnd(), 7);
const sx = rnd() * W, sy = rnd() * H, tx = mx + dx * cell, ty = myF + dy * cell;
const ex = tx - sx, ey = ty - sy, len = Math.hypot(ex, ey) || 1;
stars.push({
sx, sy, tx, ty, px: -ey / len, py: ex / len, named: false,
r: pixels ? pixels[o] : 244, g: pixels ? pixels[o + 1] : 232, b: pixels ? pixels[o + 2] : 198,
k: (rnd() * 3) | 0, sz: cell * (.22 + .75 * big),
bri: (.1 + .75 * Math.max(big, Math.pow(rnd(), 4))) * (.3 + .7 * ss(H * .04, H * .24, sy)),
tw: .6 + rnd() * 2.2, ph: rnd() * TAU,
delay: rnd() * 1.1, dur: 1.7 + rnd() * .9, arc: (rnd() - .5) * W * .5
});
}
document.querySelectorAll("[data-n]").forEach(el => { el.textContent = stars.length; });
bg = [];
for (let i = 0; i < 70; i++) bg.push({ x: rnd() * W, y: H * (.16 + rnd() * .8), sz: .6 + rnd() * 1.3, tw: .5 + rnd() * 2, ph: rnd() * TAU, k: (rnd() * 3) | 0, big: i < 9 });
clouds = [
{ x: rnd() * W, y: H * .88, sc: W / 368 * 1.3, v: 5, a: .5 },
{ x: rnd() * W, y: H * .95, sc: W / 368 * 1.8, v: -8, a: .6 },
{ x: rnd() * W, y: H * .8, sc: W / 368 * .9, v: 3.5, a: .32 }
];
plant(boy); plant(girl);
buildName();
}
function buildName() {
nameNodes = []; nameEdges = [];
for (const p of stars) {
const ex = p.tx - p.sx, ey = p.ty - p.sy, len = Math.hypot(ex, ey) || 1;
p.named = false; p.px = -ey / len; p.py = ex / len;
}
const fs = W * .28, cw = Math.ceil(W), ch = Math.ceil(H * .32), cy = W * .2;
const c = document.createElement("canvas"); c.width = cw; c.height = ch;
const g = c.getContext("2d", { willReadFrequently: true });
g.font = "700 " + fs + "px 'Aref Ruqaa', 'Amiri', 'Times New Roman', serif";
g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillStyle = "#fff";
g.fillText("إيمي", cw / 2, cy);
let d;
try { d = g.getImageData(0, 0, cw, ch).data; } catch (err) { return; }
const inside = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < cw && y < ch && d[(y * cw + x) * 4 + 3] > 110; };
const pts = [];
for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) if (inside(x, y)) pts.push([x, y]);
if (pts.length < 60 || !stars.length) return;
const K = Math.min(640, stars.length);
for (let i = 0; i < K; i++) {
const p = stars[Math.floor(i * stars.length / K)], q = pts[(rnd() * pts.length) | 0];
p.named = true; p.nx = q[0] + rnd() * 2 - 1; p.ny = q[1] + rnd() * 2 - 1;
p.nDelay = rnd(); p.nDur = 1.3 + rnd() * .8; p.nArc = (rnd() - .5) * W * .25; p.nsz = 1.4 + rnd() * .9;
let ex = p.nx - p.sx, ey = p.ny - p.sy, len = Math.hypot(ex, ey) || 1;
p.npx = -ey / len; p.npy = ex / len;
ex = p.tx - p.nx; ey = p.ty - p.ny; len = Math.hypot(ex, ey) || 1;
p.px = -ey / len; p.py = ex / len;
}
const nodes = [pts.reduce((a, b) => b[0] > a[0] ? b : a)], dist = pts.map(() => Infinity);
while (nodes.length < 24) {
const lastN = nodes[nodes.length - 1];
let best = 0, bi = 0;
for (let i = 0; i < pts.length; i++) {
const dd = Math.hypot(pts[i][0] - lastN[0], pts[i][1] - lastN[1]);
if (dd < dist[i]) dist[i] = dd;
if (dist[i] > best) { best = dist[i]; bi = i; }
}
if (best < fs * .06) break;
nodes.push(pts[bi]);
}
const cand = [];
for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
const A = nodes[i], B = nodes[j], L = Math.hypot(A[0] - B[0], A[1] - B[1]);
if (L > fs * .5) continue;
let hit = 0;
for (let q = 1; q < 10; q++) if (inside(A[0] + (B[0] - A[0]) * q / 10, A[1] + (B[1] - A[1]) * q / 10)) hit++;
if (hit >= 8) cand.push([L, i, j]);
}
cand.sort((a, b) => a[0] - b[0]);
const par = nodes.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i]));
const edges = [];
for (const [, i, j] of cand) { const a = find(i), b = find(j); if (a !== b) { par[a] = b; edges.push(nodes[i][0] > nodes[j][0] ? [i, j] : [j, i]); } }
edges.sort((a, b) => nodes[b[0]][0] - nodes[a[0]][0]);   // drawn right to left, the way the name is written
nameNodes = nodes; nameEdges = edges;
}
function drawConstellation(t, w) {
if (!nameNodes.length) return;
const a = ss(2.3, 3.3, t) * (1 - ss(12 * BAR - .5, 12 * BAR + .1, t));
if (a <= 0) return;
ctx.strokeStyle = "#fff4d6"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
nameEdges.forEach((e, i) => {
const q = clamp((t - 2.6 - i * .13) / .5);
if (q <= 0) return;
const A = nameNodes[e[0]], B = nameNodes[e[1]];
ctx.globalAlpha = a * .65;
ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q); ctx.stroke();
});
ctx.fillStyle = "#fff4d6";
nameNodes.forEach((n, i) => {
ctx.globalAlpha = a * (.75 + .25 * Math.sin(w * 2 + i));
sparkle(n[0], n[1], 3.6 + 1.5 * Math.sin(w * 1.7 + i * 2), 0);
});
ctx.globalAlpha = 1;
}
