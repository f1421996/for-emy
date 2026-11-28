"use strict";
function frame(now) {
const w = now / 1000, dt = Math.min(50, now - last || 16);
last = now;
const t = state === "play" ? Math.max(0, (now - p0) / 1000) : state === "still" ? 17 * BAR : 0;
const b = t / BAR;
tl = t;
while (state !== "rest" && cueIdx < CUES.length && b >= CUES[cueIdx][0]) CUES[cueIdx++][1]();
while (blowT !== null && postIdx < POST.length && t - blowT >= POST[postIdx][0]) POST[postIdx++][1]();
if (state === "play" && blowT === null && b >= 31) blow();   // nobody blew: the wind does it
if (counting) cap.textContent = "ومن يومها اكتمل " + Math.round(lerp(1, MOONS, eio(clamp((t - 2.6) / 2.6)))) + " مرة";
listenMic(dt);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, H);
const rise = clamp(t / (2 * BAR));
my = myF + (1 - (1 - Math.pow(1 - rise, 3))) * R * .5;
const pulse = b >= 4 ? Math.exp(-((t / BEAT) % 1) * 3.2) : 0;
const gT = t - 12 * BAR, pa = pixels ? ss(3.3, 4.5, gT) : 0;
const lit = state !== "play" || t > 5.2 ? 1 : t < .8 ? lerp(1, CRESCENT, eio(t / .8)) : t < 2.6 ? CRESCENT : lerp(CRESCENT, 1, eio((t - 2.6) / 2.6));
tiltX += (tiltTX - tiltX) * .08; tiltY += (tiltTY - tiltY) * .08;
const tk = gT > 0 ? Math.max(0, 1 - gT) : 1;
ctx.save(); ctx.translate(tiltX * 10 * tk, tiltY * 7 * tk);
drawBg(w, pulse);
if (gT < 3.8) drawStars(w, gT, t - .1, false, 1);
drawConstellation(t, w);
ctx.restore();
drawShoots(w, dt);
drawLanterns(dt, true);
drawMoon(pa, pulse, lit);
if (gT > 0 && pa < 1) drawStars(w, gT, t - .1, true, 1 - pa);
pose(t, w, state === "play");
drawBoy(boy); drawGirl(girl, w * 5);
drawGift(b, w);
drawCake(t, w, dt);
drawLanterns(dt, false);
fireworks(t, b, dt);
ctx.save(); ctx.translate(-tiltX * 6, 0); drawClouds(dt); ctx.restore();
}
function loop(now) {
if (!typing || ++skip % 5 === 0) { try { frame(now); } catch (err) { if (window.console) console.error(err); } }
if (!reduce) raf = requestAnimationFrame(loop);
}
function reset() {
cancelAnimationFrame(raf);
stopMusic();
micOff();
state = "rest"; cueIdx = 0; capTok++;
blowT = null; postIdx = 0; counting = false; puffs = []; gift = null; starting = false; blowBtn.hidden = true;
shoots = []; sparks = []; rockets = []; lanterns = []; nextBurst = 0;
cap.classList.remove("on"); cap.textContent = "";
greet.classList.remove("on"); title.classList.remove("off");
muteBtn.hidden = true;
secretOn = false; secretEl.classList.remove("on"); greet.classList.remove("gone");
after.hidden = true; after.classList.remove("show");
syncBlocks();
boy.th = -START; girl.th = START; plant(boy); plant(girl);
raf = requestAnimationFrame(loop);
}
async function start() {
if (state !== "rest" || locked || !photoOk || starting) return;
before.hidden = true;
if (reduce) { blowT = 14.5 * BAR; state = "still"; requestAnimationFrame(frame); return; }
starting = true;
initAudio();   // inside the tap, so the browser lets it play
const DM = window.DeviceMotionEvent;
if (DM && typeof DM.requestPermission === "function") {
try { if (await DM.requestPermission() === "granted") listenMotion(); } catch (err) { /* tilt and shake stay off */ }
}
if (!starting) return;
scheduleMusic();
p0 = performance.now() + 120;
state = "play"; starting = false;
}
$("#go").addEventListener("click", start);
$("#again").addEventListener("click", () => {
reset();
window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
start();
});
muteBtn.addEventListener("click", () => {
muted = !muted;
muteBtn.classList.toggle("off", muted);
muteBtn.setAttribute("aria-label", muted ? "شغّلي الصوت" : "كتم الصوت");
if (master && actx) master.gain.setTargetAtTime(muted ? 0 : .9, actx.currentTime, .03);
});
let rz = 0, lastW = 0;
window.addEventListener("resize", () => {
clearTimeout(rz);
rz = setTimeout(() => { const nw = stage.getBoundingClientRect().width; if (Math.abs(nw - lastW) > 1) { lastW = nw; layout(); } }, 200);
});
window.__seek = s => { p0 = performance.now() - s * 1000; };
function secret() {
if (secretOn) return;
secretOn = true;
setCap(""); greet.classList.add("gone"); secretEl.classList.add("on");
if (reduce) return;
volley(8);
for (let i = 0; i < 9; i++) lanterns.push({ x: W * (.06 + .88 * rnd()), y: H + 20 + rnd() * H * .4, s: (12 + rnd() * 10) * W / 368, v: (22 + rnd() * 16) * W / 368, t: rnd() * 9, ph: rnd() * TAU, far: false });
if (actx && bus) { try { const t0 = actx.currentTime + .05; [79, 83, 86, 91, 95, 98].forEach((m, i) => pluck(m, t0 + i * .1, 1, .13)); } catch (err) { /* sound is optional */ } }
}
stage.addEventListener("click", e => {
if (e.target.closest("button") || state === "rest") return;
const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
if (state === "play" && tl >= CAKE_T && blowT === null) { if (y < H * .4) blow(); return; }
if (state === "play" && (blowT === null || tl < blowT + 6)) return;
if (Math.hypot(x - mx, y - myF) <= R) secret();
});
function blow() {
if (blowT !== null || state !== "play" || tl < CAKE_T) return;
blowT = tl; micOff(); blowBtn.hidden = true; setCap("");
const k = W / 368, cw = W * .34, top = W * .3 - W * .115 - W * .065;
for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
puffs.push({ x: mx + (i - 2) * cw * .19, y: top - 4 * k, vx: (rnd() - .5) * .02 * k, vy: -(.02 + rnd() * .03) * k, age: -j * 90, life: 900 + rnd() * 700, r: (2 + rnd() * 3) * k });
}
nextBurst = blowT + .9;
if (actx && bus) { try { const t0 = actx.currentTime + .05; [74, 79, 83, 86, 91].forEach((m, i) => pluck(m, t0 + i * .09, 1, .12)); } catch (err) { /* sound is optional */ } }
}
async function micOn() {
blowBtn.hidden = true;
try {
mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
if (blowT !== null || state !== "play" || !actx) { micOff(); return; }
analyser = actx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .5;
actx.createMediaStreamSource(mic).connect(analyser);
micBuf = new Uint8Array(analyser.frequencyBinCount);
setCap("يلا… انفخي في الموبايل!");
} catch (err) { micOff(); if (blowT === null) setCap("دوسي على التورتة عشان تطفي الشمع."); }
}
function micOff() {
if (mic) mic.getTracks().forEach(tr => tr.stop());
mic = null; analyser = null; micLevel = 0; micHot = 0;
}
function listenMic(dt) {
if (!analyser || blowT !== null) return;
analyser.getByteFrequencyData(micBuf);
let low = 0;
for (let i = 1; i < 8; i++) low += micBuf[i];
low /= 7;
micLevel += (clamp((low - 95) / 100) - micLevel) * .3;
micHot = low > 165 ? micHot + dt : Math.max(0, micHot - dt * 2);
if (micHot > 200) blow();
}
blowBtn.addEventListener("click", micOn);
const wishInput = $("#wishtxt");
function sendWish() {
if (!wishInput.value.trim() || state === "rest") return;
wishInput.value = ""; wishInput.blur();
lanterns.push({ x: mx + (rnd() - .5) * W * .4, y: H + 30, s: 26 * W / 368, v: 42 * W / 368, t: 0, ph: rnd() * TAU, far: false, wish: true });
setCap("أمنيتك في طريقها للسما…");
setTimeout(() => { try { stage.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" }); } catch (err) { window.scrollTo(0, 0); } }, 350);
setTimeout(() => { if (cap.textContent.indexOf("أمنيتك") === 0) setCap(""); }, 7000);
}
$("#wishgo").addEventListener("click", sendWish);
wishInput.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sendWish(); } });
wishInput.addEventListener("focus", () => { typing = true; });
wishInput.addEventListener("blur", () => { typing = false; });
function burstAt(e, n, sp) {
if (sparks.length > 900) return;
const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = W / 368;
for (let i = 0; i < n; i++) {
const a = rnd() * TAU, v = (.02 + rnd() * sp) * k;
sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 450 + rnd() * 550, sz: (2 + rnd() * 3.4) * k, col: SPARK[(rnd() * SPARK.length) | 0], rot: rnd() * 1.57 });
}
}
stage.addEventListener("pointerdown", e => { if (reduce || e.target.closest("button")) return; dragging = true; burstAt(e, 12, .13); });
stage.addEventListener("pointermove", e => {
if (!dragging || performance.now() - lastTrail < 30) return;
lastTrail = performance.now(); burstAt(e, 2, .04);
});
["pointerup", "pointercancel", "pointerleave"].forEach(n => stage.addEventListener(n, () => { dragging = false; }));
function listenMotion() {
if (motionOn || reduce) return;
motionOn = true;
window.addEventListener("deviceorientation", e => {
if (e.gamma == null) return;
tiltTX = clamp(e.gamma / 35, -1, 1); tiltTY = clamp(((e.beta || 0) - 45) / 35, -1, 1);
});
window.addEventListener("devicemotion", e => {
const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null, g = e.accelerationIncludingGravity;
const m = a ? Math.hypot(a.x, a.y, a.z || 0) : g && g.x != null ? Math.abs(Math.hypot(g.x, g.y, g.z || 0) - 9.8) : 0;
if (m > 15 && performance.now() - lastShake > 2500) { lastShake = performance.now(); for (let i = 0; i < 9; i++) shootStar(i * 130); }
});
}
const pad = n => String(n).padStart(2, "0");
function tickLock() {
const left = unlockMs - Date.now();
if (left <= 0) { unlock(true); return; }
const sec = Math.floor(left / 1000), d = Math.floor(sec / 86400);
$("#lkcount").textContent = pad(Math.floor(sec % 86400 / 3600)) + ":" + pad(Math.floor(sec % 3600 / 60)) + ":" + pad(sec % 60);
$("#lkdays").textContent = "فاضل" + (d === 0 ? "" : d === 1 ? " يوم و" : d === 2 ? " يومين و" : d <= 10 ? " " + d + " أيام و" : " " + d + " يوم و");
}
function setLock() {
locked = true;
lockEl.hidden = false; syncBlocks();
eyebrow.textContent = "قرّب عيد ميلاد";
tickLock();
if (locked) lockTimer = setInterval(tickLock, 1000);
}
function unlock(live) {
clearInterval(lockTimer);
locked = false;
lockEl.hidden = true; syncBlocks();
eyebrow.textContent = "الليلة عيد ميلاد";
if (live && !reduce) volley(6);
}
function boot() {
layout(); lastW = W; reset();
if (unlockMs && Date.now() < unlockMs && !bypass) setLock();
if (!(window.DeviceMotionEvent && typeof window.DeviceMotionEvent.requestPermission === "function")) listenMotion();
if (document.fonts && document.fonts.load) {
document.fonts.load("700 40px 'Aref Ruqaa'").then(() => { if (state === "rest") buildName(); }).catch(() => {});
}
}
function syncBlocks() {
const rest = state === "rest";
lockNote.hidden = !locked;
gate.hidden = locked || photoOk || !rest;
before.hidden = locked || !photoOk || !rest;
}
async function decryptPhoto(pw) {
const norm = pw.trim().toLowerCase().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
if (!encData) encData = await (await fetch(PHOTO_ENC)).json();
const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: bytes(encData.s), iterations: encData.n, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(encData.iv) }, key, bytes(encData.d));
return URL.createObjectURL(new Blob([plain], { type: encData.t }));
}
gate.addEventListener("submit", async e => {
e.preventDefault();
if (photoOk || !pwInput.value.trim()) return;
pwErr.textContent = "";
if (!window.crypto || !crypto.subtle) { pwErr.textContent = "الصفحة لازم تتفتح من لينك https."; return; }
let url;
try { url = await decryptPhoto(pwInput.value); }
catch (err) { pwErr.textContent = encData ? "كلمة السر مش صح، جرّبي تاني." : "الصورة ماحمّلتش، اتأكدي من النت وجرّبي تاني."; return; }
const im = new Image();
im.onload = () => {
try {
const c = document.createElement("canvas"); c.width = c.height = N;
const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
const side = Math.min(im.naturalWidth, im.naturalHeight);
g.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, N, N);
pixels = g.getImageData(0, 0, N, N).data; img = im;
} catch (err) { pixels = null; img = null; }
photoOk = true; pwInput.value = "";
layout(); reset();
$("#go").focus();
};
im.onerror = () => { pwErr.textContent = "الصورة ماحمّلتش، جرّبي تاني."; };
im.src = url;
});
boot();
