"use strict";
function sparkle(x, y, r, rot) {
ctx.beginPath();
for (let i = 0; i < 8; i++) {
const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .3 : r;
if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
}
ctx.closePath(); ctx.fill();
}
function drawBg(w, pulse) {
for (const s of bg) {
const tw = Math.sin(w * s.tw + s.ph);
ctx.globalAlpha = clamp((.25 + .6 * tw * tw) * (1 + pulse * .5));
ctx.fillStyle = STAR[s.k];
if (s.big) sparkle(s.x, s.y, 2.2 + 2.6 * tw * tw, 0);
else ctx.fillRect(s.x, s.y, s.sz, s.sz);
}
ctx.globalAlpha = 1;
}
function drawStars(w, gT, tN, post, fade) {
const flying = gT > 0;
for (const p of stars) {
let s = 0;
if (flying) { let u = (gT - p.delay) / p.dur; u = u < 0 ? 0 : u > 1 ? 1 : u; s = u * u * u * (u * (u * 6 - 15) + 10); }
if ((s > 0) !== post) continue;
const tw = Math.sin(w * p.tw + p.ph), bend = Math.sin(Math.PI * s) * p.arc;
let bx = p.sx, by = p.sy, bsz = p.sz, ba = p.bri * (.45 + .55 * tw * tw);
if (p.named && tN > 0) {
let e = (tN - p.nDelay) / p.nDur; e = e < 0 ? 0 : e > 1 ? 1 : e; e = e * e * (3 - 2 * e);
const nb = Math.sin(Math.PI * e) * p.nArc;
bx += (p.nx - p.sx) * e + p.npx * nb; by += (p.ny - p.sy) * e + p.npy * nb;
bsz += (p.nsz - p.sz) * e; ba += (.72 + .28 * tw * tw - ba) * e;
}
const x = bx + (p.tx - bx) * s + p.px * bend, y = by + (p.ty - by) * s + p.py * bend;
const sz = bsz + (cell * 1.06 - bsz) * s;
ctx.globalAlpha = (ba * (1 - s) + s) * fade;
if (s === 0) ctx.fillStyle = STAR[p.k];
else {
const c = s * s, m = STAR_RGB[p.k];
ctx.fillStyle = "rgb(" + ((m[0] + (p.r - m[0]) * c) | 0) + "," + ((m[1] + (p.g - m[1]) * c) | 0) + "," + ((m[2] + (p.b - m[2]) * c) | 0) + ")";
}
ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
}
ctx.globalAlpha = 1;
}
function shootStar(delay) {
const k = W / 368;
shoots.push({ x: W * (.35 + .75 * rnd()), y: H * (.02 + .26 * rnd()), vx: -.46 * k, vy: .21 * k, age: -delay, life: 700 });
}
function drawShoots(w, dt) {
if (w >= nextShoot) { nextShoot = w + 2.2 + rnd() * 3.5; shootStar(0); }
ctx.lineCap = "round";
for (let i = shoots.length - 1; i >= 0; i--) {
const s = shoots[i]; s.age += dt;
if (s.age < 0) continue;
if (s.age > s.life) { shoots.splice(i, 1); continue; }
s.x += s.vx * dt; s.y += s.vy * dt;
const tx = s.x - s.vx * 150, ty = s.y - s.vy * 150;
const gr = ctx.createLinearGradient(s.x, s.y, tx, ty);
gr.addColorStop(0, "rgba(255,248,225,.95)"); gr.addColorStop(1, "rgba(255,248,225,0)");
ctx.globalAlpha = Math.sin(Math.PI * s.age / s.life);
ctx.strokeStyle = gr; ctx.lineWidth = 1.7;
ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
}
ctx.globalAlpha = 1;
}
function drawMoon(pa, pulse, lit) {
const halo = ctx.createRadialGradient(mx, my, R * .9, mx, my, R * 1.95);
halo.addColorStop(0, "rgba(255,240,200," + (.34 + .12 * pulse) * (.3 + .7 * lit) + ")"); halo.addColorStop(1, "rgba(255,240,200,0)");
ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, R * 1.95, 0, TAU); ctx.fill();
const m = moonSprite;
ctx.drawImage(m.c, mx - R - m.pad, my - R - m.pad, R * 2 + m.pad * 2, R * 2 + m.pad * 2);
if (lit < .999) {   // the unlit part of a waxing moon: left limb, closed by the terminator
const kx = 1 - 2 * lit;
ctx.fillStyle = "rgba(9,14,40,.9)";
ctx.beginPath();
ctx.arc(mx, my, R + .6, -Math.PI / 2, Math.PI / 2, true);
ctx.ellipse(mx, my, Math.abs(kx) * R, R + .6, 0, Math.PI / 2, kx > 0 ? -Math.PI / 2 : Math.PI * 1.5, kx > 0);
ctx.fill();
}
if (pa > 0 && img) {
ctx.save();
ctx.beginPath(); ctx.arc(mx, my, R - .5, 0, TAU); ctx.clip();
ctx.globalAlpha = pa;
ctx.drawImage(img, mx - R, my - R, R * 2, R * 2);
const v = ctx.createRadialGradient(mx, my, R * .72, mx, my, R);
v.addColorStop(0, "rgba(10,16,48,0)"); v.addColorStop(1, "rgba(10,16,48,.38)");
ctx.fillStyle = v; ctx.fillRect(mx - R, my - R, R * 2, R * 2);
ctx.restore();
ctx.globalAlpha = pa * .85; ctx.strokeStyle = "#fff4d6"; ctx.lineWidth = 2;
ctx.beginPath(); ctx.arc(mx, my, R - 1, 0, TAU); ctx.stroke();
ctx.globalAlpha = 1;
}
}
function drawLanterns(dt, far) {
for (const l of lanterns) {
if ((l.far || (!l.wish && Math.abs(l.x - mx) < R + 14)) !== far) continue;
if (far) { l.y -= l.v * dt / 1000; l.t += dt / 1000; if (l.y < -50) { l.y = H + 40 + rnd() * 80; l.x = W * (.06 + .88 * rnd()); } }
else { l.y -= l.v * dt / 1000; l.t += dt / 1000; if (l.y < -50) { l.y = H + 40 + rnd() * 80; l.x = W * (.06 + .88 * rnd()); } }
const x = l.x + Math.sin(l.t * .7 + l.ph) * 10, s = l.s, h = s * 1.3;
ctx.save(); ctx.translate(x, l.y); ctx.rotate(Math.sin(l.t * .9 + l.ph) * .09);
ctx.globalAlpha = l.far ? .6 : .92;
ctx.shadowColor = "rgba(255,170,80,.85)"; ctx.shadowBlur = Math.min(s * 1.1, 16) * dpr;
const gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
gr.addColorStop(0, "#ffe1a0"); gr.addColorStop(.6, "#ffb45e"); gr.addColorStop(1, "#ff8f3f");
ctx.fillStyle = gr;
ctx.beginPath();
ctx.moveTo(-s * .5, -h * .3); ctx.quadraticCurveTo(0, -h * .72, s * .5, -h * .3);
ctx.lineTo(s * .33, h * .5); ctx.lineTo(-s * .33, h * .5); ctx.closePath(); ctx.fill();
ctx.shadowBlur = 0;
ctx.fillStyle = "rgba(255,250,220," + (.75 + .25 * Math.sin(l.t * 9 + l.ph)) + ")";
ctx.beginPath(); ctx.ellipse(0, h * .32, s * .16, s * .22, 0, 0, TAU); ctx.fill();
ctx.restore();
}
ctx.globalAlpha = 1;
}
function spawnRocket(delay) {
const x = W * (.1 + .8 * rnd()), y = H * (.05 + .3 * rnd());
rockets.push({ x, y, y0: y + H * .24, age: -delay, col: SPARK[(rnd() * SPARK.length) | 0] });
}
function volley(n) { for (let i = 0; i < n; i++) spawnRocket(i * 150); }
function fireworks(t, b, dt) {
if (state === "play" && blowT !== null && t >= nextBurst) {
nextBurst = t + (t - blowT < 10 ? .38 + rnd() * .5 : 1.8 + rnd() * 2.4);
spawnRocket(0);
}
const k = W / 368;
ctx.lineCap = "round";
for (let i = rockets.length - 1; i >= 0; i--) {
const r = rockets[i]; r.age += dt;
if (r.age < 0) continue;
const u = r.age / 430;
if (u >= 1) {
rockets.splice(i, 1);
for (let n = 0; n < 38; n++) {
const a = rnd() * TAU, sp = (.04 + rnd() * .2) * k;
sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 1000 + rnd() * 1000, sz: (2.4 + rnd() * 4.6) * k, col: rnd() < .3 ? SPARK[0] : r.col, rot: rnd() * 1.57 });
}
continue;
}
const e = 1 - (1 - u) * (1 - u), y = lerp(r.y0, r.y, e);
ctx.globalAlpha = .8 * (1 - u * .5); ctx.strokeStyle = r.col; ctx.lineWidth = 1.6;
ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x, y + 16 * (1 - u) + 3); ctx.stroke();
}
for (let i = sparks.length - 1; i >= 0; i--) {
const s = sparks[i]; s.age += dt;
if (s.age > s.life) { sparks.splice(i, 1); continue; }
s.vx *= .985; s.vy = s.vy * .985 + .00018 * dt * k;
s.x += s.vx * dt; s.y += s.vy * dt;
const q = 1 - s.age / s.life;
ctx.globalAlpha = q; ctx.fillStyle = s.col;
sparkle(s.x, s.y, s.sz * (.5 + .5 * q), s.rot + s.age * .001);
}
ctx.globalAlpha = 1;
}
function rrect(x, y, w, h, r) {
ctx.beginPath(); ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawCake(t, w, dt) {
if (state !== "play" || t < CAKE_T || (blowT !== null && t > blowT + 2.8)) return;
const k = W / 368, inn = eio(clamp((t - CAKE_T) / .7)), out = blowT === null ? 1 : 1 - ss(blowT + .7, blowT + 1.8, t);
const cx = mx, by = W * .3, cw = W * .34 * inn, ch = W * .115 * inn, hc = W * .065 * inn, lit = blowT === null;
const top = by - ch - hc;
ctx.save();
ctx.globalAlpha = out * inn;
const gl = ctx.createRadialGradient(cx, by - ch, 0, cx, by - ch, W * .3);
gl.addColorStop(0, "rgba(255,214,150," + (lit ? .3 : .1) + ")"); gl.addColorStop(1, "rgba(255,214,150,0)");
ctx.fillStyle = gl; ctx.fillRect(cx - W * .3, by - ch - W * .3, W * .6, W * .6);
ctx.fillStyle = "#cbd7ff"; ctx.beginPath(); ctx.ellipse(cx, by, cw * .62, 5 * k, 0, 0, TAU); ctx.fill();
const gr = ctx.createLinearGradient(0, by - ch, 0, by); gr.addColorStop(0, "#ffe9c2"); gr.addColorStop(1, "#eec98d");
ctx.fillStyle = gr; rrect(cx - cw / 2, by - ch, cw, ch, 7 * k * inn); ctx.fill();
ctx.fillStyle = "#f0a6c0"; ctx.fillRect(cx - cw / 2 + 5 * k, by - ch * .3, cw - 10 * k, 2.4 * k);
ctx.fillStyle = "#fff8ea"; rrect(cx - cw / 2, by - ch, cw, ch * .4, 7 * k * inn); ctx.fill();
for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx - cw / 2 + cw * (i + .5) / 6, by - ch * .62, cw * .075, 0, Math.PI); ctx.fill(); }
const cols = ["#becdff", "#f0a6c0", "#a8e6d9", "#f0a6c0", "#becdff"];
for (let i = 0; i < 5; i++) {
const x = cx + (i - 2) * cw * .19;
ctx.fillStyle = cols[i]; rrect(x - 2.6 * k, top, 5.2 * k, hc + 2 * k, 2 * k); ctx.fill();
if (!lit) continue;
const fl = (1 + .14 * Math.sin(w * 17 + i * 2.1) + .08 * Math.sin(w * 29 + i)) * (1 - .55 * micLevel);
const fh = W * .042 * fl, lean = (micLevel * .9 + .06 * Math.sin(w * 5 + i)) * W * .03;
ctx.shadowColor = "rgba(255,180,80,.9)"; ctx.shadowBlur = 12 * dpr; ctx.fillStyle = "#ffd98a";
ctx.beginPath(); ctx.moveTo(x, top - k);
ctx.quadraticCurveTo(x - fh * .42 + lean * .4, top - fh * .45, x + lean, top - fh);
ctx.quadraticCurveTo(x + fh * .42 + lean * .4, top - fh * .45, x, top - k); ctx.fill();
ctx.shadowBlur = 0; ctx.fillStyle = "#fffbe8";
ctx.beginPath(); ctx.ellipse(x + lean * .3, top - fh * .28, fh * .13, fh * .22, 0, 0, TAU); ctx.fill();
}
ctx.restore();
for (let i = puffs.length - 1; i >= 0; i--) {   // smoke once the candles are out
const p = puffs[i]; p.age += dt;
if (p.age < 0) continue;
if (p.age > p.life) { puffs.splice(i, 1); continue; }
p.x += p.vx * dt + Math.sin(p.age * .004 + i) * .12; p.y += p.vy * dt;
const q = p.age / p.life;
ctx.fillStyle = "rgba(205,210,238," + .5 * (1 - q) + ")";
ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + 2 * q), 0, TAU); ctx.fill();
}
}
function drawClouds(dt) {
for (const c of clouds) {
c.x += c.v * dt / 1000;
const cw = 320 * c.sc;
if (c.v > 0 && c.x > W) c.x = -cw; else if (c.v < 0 && c.x < -cw) c.x = W;
ctx.globalAlpha = c.a;
ctx.drawImage(cloudSprite, c.x, c.y - 60 * c.sc, cw, 120 * c.sc);
}
ctx.globalAlpha = 1;
}
