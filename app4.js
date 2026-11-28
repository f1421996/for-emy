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
function drawShoots(w, dt) {
if (w >= nextShoot) {
nextShoot = w + 2.2 + rnd() * 3.5;
const k = W / 368;
shoots.push({ x: W * (.35 + .75 * rnd()), y: H * (.02 + .26 * rnd()), vx: -.46 * k, vy: .21 * k, age: 0, life: 700 });
}
ctx.lineCap = "round";
for (let i = shoots.length - 1; i >= 0; i--) {
const s = shoots[i]; s.age += dt;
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
function drawMoon(pa, pulse) {
const halo = ctx.createRadialGradient(mx, my, R * .9, mx, my, R * 1.95);
halo.addColorStop(0, "rgba(255,240,200," + (.34 + .12 * pulse) + ")"); halo.addColorStop(1, "rgba(255,240,200,0)");
ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, R * 1.95, 0, TAU); ctx.fill();
const m = moonSprite;
ctx.drawImage(m.c, mx - R - m.pad, my - R - m.pad, R * 2 + m.pad * 2, R * 2 + m.pad * 2);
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
if ((l.far || Math.abs(l.x - mx) < R + 14) !== far) continue;
if (far) { l.y -= l.v * dt / 1000; l.t += dt / 1000; if (l.y < -50) { l.y = H + 40 + rnd() * 80; l.x = W * (.06 + .88 * rnd()); } }
else { l.y -= l.v * dt / 1000; l.t += dt / 1000; if (l.y < -50) { l.y = H + 40 + rnd() * 80; l.x = W * (.06 + .88 * rnd()); } }
const x = l.x + Math.sin(l.t * .7 + l.ph) * 10, s = l.s, h = s * 1.3;
ctx.save(); ctx.translate(x, l.y); ctx.rotate(Math.sin(l.t * .9 + l.ph) * .09);
ctx.globalAlpha = l.far ? .6 : .92;
ctx.shadowColor = "rgba(255,170,80,.85)"; ctx.shadowBlur = s * 1.1 * dpr;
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
if (state === "play" && b >= 14.5 && t >= nextBurst) {
nextBurst = t + (b < 20 ? .38 + rnd() * .5 : 1.8 + rnd() * 2.4);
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
function setCap(txt) {
const k = ++capTok;
cap.classList.remove("on");
setTimeout(() => { if (k !== capTok) return; cap.textContent = txt; if (txt) cap.classList.add("on"); }, reduce ? 0 : 390);
}
const CUES = [
[.02, () => { title.classList.add("off"); muteBtn.hidden = !actx; setCap("الليلة القمر ساب مكانه في السما…"); }],
[2, () => setCap("ونزل مخصوص عشان عيد ميلادك.")],
[4.3, () => setCap("والليلة دي، كله بيرقص.")],
[7.5, () => setCap("عشان في واحدة بتحب القمر والنجوم…")],
[10, () => setCap("اسمها مكتوب فوق في السما.")],
[12, () => setCap("والنجوم قررت ترسمها على وش القمر.")],
[14.4, () => { setCap(""); greet.classList.add("on"); }],
[15, () => {
if (lanterns.length) return;
for (let i = 0; i < 11; i++) {
const far = i % 3 === 0;
lanterns.push({ x: W * (.06 + .88 * rnd()), y: H + 30 + rnd() * H * .9, s: (far ? 10 : 14 + rnd() * 10) * W / 368, v: (far ? 12 : 17 + rnd() * 12) * W / 368, t: rnd() * 9, ph: rnd() * TAU, far });
}
}],
[16.2, () => {
after.querySelectorAll(".r").forEach((el, i) => { el.style.animationDelay = (i * 300) + "ms"; });
after.hidden = false; after.classList.add("show");
}],
[24, () => { if (!secretOn) setCap("لسه في سر صغير مستخبي هنا…"); }],
[28.5, () => { if (!secretOn) setCap("جرّبي تدوسي على القمر."); }],
[34, () => { if (!secretOn) setCap(""); }]
];
