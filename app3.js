"use strict";
function basis(d) {
const s = Math.sin(d.th), c = Math.cos(d.th);
d.ox = mx + R * s; d.oy = my - R * c; d.ux = s; d.uy = -c; d.rx = c; d.ry = s;
}
function P(d, x, y, noBob) {
if (!noBob) {
const hy = HIP + d.bob; y += d.bob;
if (y > hy) {
const dy = y - hy, sn = Math.sin(d.lean), cs = Math.cos(d.lean), nx = x * cs + dy * sn;
y = hy - x * sn + dy * cs; x = nx;
}
}
return [d.ox + (d.rx * x + d.ux * y) * hF, d.oy + (d.ry * x + d.uy * y) * hF];
}
function ik(a, t, l1, l2, pref) {
let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 1e-4;
const mxl = (l1 + l2) * .998;
if (d > mxl) { dx *= mxl / d; dy *= mxl / d; d = mxl; }
const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q));
const px = a[0] + dx * q / d, py = a[1] + dy * q / d;
let ox = -dy * h / d, oy = dx * h / d;
if (ox * pref[0] + oy * pref[1] < 0) { ox = -ox; oy = -oy; }
return [px + ox, py + oy, a[0] + dx, a[1] + dy];
}
function circle(p, r) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill(); }
function line(a, b, w) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function limb(a, j, w) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(j[0], j[1]); ctx.lineTo(j[2], j[3]); ctx.stroke(); }
function arm(d, S, T, w) {
const pref = [-d.ux - d.rx * d.face * .5, -d.uy - d.ry * d.face * .5];
const j = ik(S, T, .17 * hF, .16 * hF, pref);
limb(S, j, w * hF); circle([j[2], j[3]], .027 * hF);
}
function footPoint(f, up) { const rr = R + (f.lift + up) * hF; return [mx + rr * Math.sin(f.a), my - rr * Math.cos(f.a)]; }
function drawBoy(d) {
const s = hF;
ctx.strokeStyle = ctx.fillStyle = d.col; ctx.lineCap = ctx.lineJoin = "round";
ctx.shadowColor = d.glow; ctx.shadowBlur = 9 * dpr;
const sit = d.sit || 0, fk = d.face * (1 - 2 * sit), hip = P(d, 0, HIP);
const prefK = [d.rx * fk + d.ux * sit * 2, d.ry * fk + d.uy * sit * 2];
for (const f of d.feet) {
const an = footPoint(f, .02), cs = Math.cos(f.a), sn = Math.sin(f.a);
limb(hip, ik(hip, an, .245 * s, .245 * s, prefK), .082 * s);
line(an, [an[0] + cs * fk * .06 * s, an[1] + sn * fk * .06 * s], .056 * s);
}
line(P(d, 0, HIP + .02), P(d, 0, .725), .175 * s);
line(P(d, -.055, .775), P(d, .055, .775), .085 * s);
const hd = P(d, .01 * d.face, .905);
line(P(d, 0, .8), hd, .05 * s);
circle(hd, .08 * s);
circle(P(d, -.016 * d.face, .932), .07 * s);
arm(d, P(d, .05, .775), d.hands[0], .056);
arm(d, P(d, -.05, .775), d.hands[1], .056);
ctx.shadowBlur = 0;
}
function drawGirl(d, wave) {
const s = hF, fl = d.flare, hw = .15 + .13 * fl, hx = d.hemX, hy = .035 + .05 * fl;
const p = (x, y) => P(d, x, y), g = (x, y) => P(d, x, y, true);
ctx.strokeStyle = ctx.fillStyle = d.col; ctx.lineCap = ctx.lineJoin = "round";
ctx.shadowColor = d.glow; ctx.shadowBlur = 9 * dpr;
for (const f of d.feet) circle(footPoint(f, .015), .022 * s);
const sL = p(-.07, .785), sR = p(.07, .785), wL = p(-.052, .6), wR = p(.052, .6);
const cy = Math.max(.34 + d.bob, hy + .04), cL = g(-.07 - .05 * fl + hx * .35, cy), cR = g(.07 + .05 * fl + hx * .35, cy);
const hL = g(-hw + hx, hy);
ctx.beginPath(); ctx.moveTo(sL[0], sL[1]); ctx.lineTo(wL[0], wL[1]);
ctx.quadraticCurveTo(cL[0], cL[1], hL[0], hL[1]);
for (let i = 1; i <= 4; i++) {
const c = g(-hw + hx + 2 * hw * (i - .5) / 4, hy - .02 - .012 * Math.sin(wave + i * 1.7));
const e = g(-hw + hx + 2 * hw * i / 4, hy + (i < 4 ? .006 * Math.sin(wave * 1.3 + i) : 0));
ctx.quadraticCurveTo(c[0], c[1], e[0], e[1]);
}
ctx.quadraticCurveTo(cR[0], cR[1], wR[0], wR[1]); ctx.lineTo(sR[0], sR[1]);
ctx.closePath(); ctx.fill();
circle(p(-.008 * d.sx, .905), .082 * s);
const a = p(-.078, .915), b1 = p(-.115, .8), b2 = p(-.1, .735), c2 = p(.1, .735), c1 = p(.115, .8), e = p(.078, .915);
ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b1[0], b1[1], b2[0], b2[1]);
ctx.lineTo(c2[0], c2[1]); ctx.quadraticCurveTo(c1[0], c1[1], e[0], e[1]); ctx.closePath(); ctx.fill();
const back = -d.face * d.sx;
const t0 = p(back * .05, .8), tc = p(back * .16, .8);
const t1 = p(back * (.18 + .03 * Math.sin(wave * .9)) + hx * 1.2, .62 + .03 * Math.cos(wave * .7));
ctx.lineWidth = .05 * s; ctx.beginPath(); ctx.moveTo(t0[0], t0[1]); ctx.quadraticCurveTo(tc[0], tc[1], t1[0], t1[1]); ctx.stroke();
arm(d, p(-.05 * d.sx, .775), d.hands[0], .05);
arm(d, p(.05 * d.sx, .775), d.hands[1], .05);
ctx.shadowBlur = 0;
}
function angles(t) {
const b = t / BAR, walkP = eio(clamp((b - 1.2) / 2.1)), wD = ss(3.85, 4.05, b);
const k = b >= 4 ? (b - 4) % 8 : 0;
const sitT = blowT === null ? Infinity : Math.max(21 * BAR, blowT + 10);
const wSit = blowT === null ? 0 : ss(sitT, sitT + 2.4, t), up = 1 - wSit;
const wGive = ss(10.85, 11, b) * (1 - ss(12, 12.25, b));
const wOpen = ss(4, 4.35, k) * (1 - ss(5.6, 5.95, k)) * wD * up;
const wTw = (win(k, 2, 3) + win(k, 6, 7)) * wD * up * (1 - wGive);
const wWave = ss(19.25, 19.5, b) * (1 - ss(20.5, 20.9, b)) * up;
const thc = .11 * Math.sin(Math.PI * (b - 4)) * wD * (1 - .7 * wWave) * up;
const del = lerp(lerp(START, D0, walkP) + (.235 - D0) * wOpen + .035 * wTw, .1, wSit);
return { b, k, wD, wOpen, wTw, wWave, wSit, wGive, thb: thc - del, thg: thc + del };
}
function plant(d) { d.feet[0].a = d.th - d.spread; d.feet[1].a = d.th + d.spread; d.feet[0].lift = d.feet[1].lift = 0; d.stepIdx = -1; }
function step(d, t, fn, base) {
const idx = Math.floor(t / BEAT);
if (idx !== d.stepIdx) {
d.stepIdx = idx;
const f = d.feet[idx & 1];
f.from = f.a; f.to = fn(t + BEAT * .8) + ((idx & 1) ? 1 : -1) * d.spread;
f.t0 = t; f.dur = BEAT * .8;
f.amp = Math.min(1, clamp(Math.abs(f.to - f.from) * R / hF / .05) + base);
}
for (const f of d.feet) {
const q = clamp((t - f.t0) / f.dur);
f.a = lerp(f.from, f.to, eio(q));
f.lift = q < 1 ? Math.sin(Math.PI * q) * d.liftAmt * f.amp : 0;
}
}
function blend(list) {
let sw = 0, x = 0, y = 0;
for (const it of list) { if (it[0] <= 0) continue; sw += it[0]; x += it[1][0] * it[0]; y += it[1][1] * it[0]; }
return [x / sw, y / sw];
}
function pose(t, w, stepping) {
const A = angles(t), b = A.b;
const walking = ss(1.2, 1.4, b) * (1 - ss(3.15, 3.35, b));
const wRest = 1 - ss(3.3, 3.5, b);
const wBow = ss(3.3, 3.5, b) * (1 - ss(3.85, 4.05, b));
let u = 0, turns = 0;
if (b >= 4 && A.k >= 2 && A.k < 3) { u = A.k - 2; turns = 1; }
else if (b >= 4 && A.k >= 6 && A.k < 7) { u = A.k - 6; turns = 2; }
const phi = TAU * turns * eio(u), spinFl = Math.sin(Math.PI * u);
const sit = A.wSit, up = 1 - sit;
const sway = Math.cos(Math.PI * (b - 4)) * A.wD * up;
const beatBob = -.02 * Math.cos(TAU * (b % 1)) * A.wD * up;
const walkBob = .012 * Math.abs(Math.sin(Math.PI * t / BEAT)) * walking;
const breath = .004 * Math.sin(w * 1.8);
boy.th = A.thb; girl.th = A.thg;
boy.sit = girl.sit = sit;
boy.bob = beatBob + walkBob + breath - .02 * wBow - .4 * sit;
girl.bob = beatBob + walkBob + breath - .07 * wBow - .4 * sit;
boy.lean = .07 * sway - .14 * A.wOpen + .5 * wBow + .05 * walking - .05 * A.wTw + .06 * sit;
girl.lean = .07 * sway + .14 * A.wOpen - .13 * wBow - .05 * walking - .22 * sit;
girl.sx = lerp(Math.cos(phi), 1, sit);
girl.flare = clamp(spinFl * up + .3 * A.wOpen + .1 * Math.abs(Math.sin(Math.PI * (b - 4))) * A.wD * up + .55 * sit);
girl.hemX = -.045 * sway + .03 * walking;
basis(boy); basis(girl);
if (stepping) { step(boy, t, tt => angles(tt).thb, .35 * A.wD); step(girl, t, tt => angles(tt).thg, .35 * A.wD); }
else { plant(boy); plant(girl); }
if (sit > 0) {   // sitting down: knees up, feet out in front
const q = hF / R;
boy.feet.forEach((f, i) => { f.a = lerp(f.a, boy.th - (i ? .27 : .2) * q, sit); f.lift *= up; });
girl.feet.forEach((f, i) => { f.a = lerp(f.a, girl.th + (i ? .14 : .09) * q, sit); f.lift *= up; });
}
const base = A.wD * up, wWv = A.wWave * A.wD, wGv = A.wGive * base * (1 - A.wWave), reach = 1 - ss(11.3, 11.6, b);
const wTw = A.wTw * (1 - A.wWave), wOp = A.wOpen * (1 - A.wWave) * (1 - A.wGive);
const wCl = Math.max(0, base - wTw - wOp - wWv - wGv);
const sw = Math.sin(Math.PI * t / BEAT) * walking, lift = .012 * Math.sin(TAU * b);
const Jc = mid(P(boy, .15, .7 + lift), P(girl, -.15, .7 + lift));
const Jt = mid(P(boy, .2, 1.02), P(girl, -.19, 1.02));
const Jo = mid(P(boy, .32, .74), P(girl, -.32, .74));
const Jw = mid(P(boy, .16, .52), P(girl, -.16, .52));
const G = mid(P(boy, .16, .7), P(girl, -.16, .7));   // where he hands her the star
boy.hands[0] = blend([[wRest, P(boy, .03 + .1 * sw, .47)], [wBow, P(boy, .08, .57)], [wCl, Jc], [wTw, Jt], [wOp, Jo], [wWv, Jw], [wGv, P(girl, -.045, .61)], [sit, P(girl, .05, .74)]]);
boy.hands[1] = blend([[wRest, P(boy, -.1 * sw, .47)], [wBow, P(boy, -.08, .5)], [wCl, P(girl, -.045, .61)], [wTw, P(boy, -.07, .5)], [wOp, P(boy, -.26, .93)], [wWv, P(boy, -.17 + .045 * Math.sin(w * 7), 1.03)], [wGv * reach, P(boy, -.03, 1.12)], [wGv * (1 - reach), G], [sit, P(boy, -.13, .66)]]);
girl.hands[0] = blend([[wRest, P(girl, -.03 - .08 * sw, .47)], [wBow, P(girl, -.19, .45)], [wCl, Jc], [wTw, Jt], [wOp, Jo], [wWv, Jw], [wGv, [G[0], G[1] + .03 * hF]], [sit, P(girl, -.05, .56)]]);
girl.hands[1] = blend([[wRest, P(girl, .02 + .08 * sw, .47)], [wBow, P(girl, .19, .45)], [wCl, P(boy, .03, .775)], [wTw, P(girl, .25 * girl.sx, .72)], [wOp, P(girl, .26, .93)], [wWv, P(girl, .17 + .045 * Math.sin(w * 7 + 1), 1.03)], [wGv * reach, P(boy, .03, .775)], [wGv * (1 - reach), [G[0], G[1] + .03 * hF]], [sit, P(girl, .03, .55)]]);
}
function drawGift(b, w) {
if (state !== "play" || b < 11 || b > 12.4) return;
const k = W / 368, hand = boy.hands[1];
let x, y, r;
if (b < 11.35) { const q = eio((b - 11) / .35); x = lerp(mx, hand[0], q); y = lerp(W * .2, hand[1] - .04 * hF, q); r = lerp(4, 11, q) * k; }
else if (b < 12) { x = hand[0]; y = hand[1] - .04 * hF; r = (11 + 4 * ss(11.6, 12, b)) * k; gift = [x, y]; }
else { const q = eio((b - 12) / .4), from = gift || hand; x = lerp(from[0], mx, q); y = lerp(from[1], myF, q); r = lerp(15, 30, q) * k; ctx.globalAlpha = 1 - q; }
ctx.shadowColor = "rgba(255,236,170,.95)"; ctx.shadowBlur = 16 * dpr; ctx.fillStyle = "#fffbe8";
sparkle(x, y, r * (1 + .15 * Math.sin(w * 9)), w * .8);
ctx.shadowBlur = 0; ctx.globalAlpha = 1;
}
