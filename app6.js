"use strict";
function frame(now) {
const w = now / 1000, dt = Math.min(50, now - last || 16);
last = now;
const t = state === "play" ? Math.max(0, (now - p0) / 1000) : state === "still" ? 17 * BAR : 0;
const b = t / BAR;
while (state !== "rest" && cueIdx < CUES.length && b >= CUES[cueIdx][0]) CUES[cueIdx++][1]();
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, H);
const rise = clamp(t / (2 * BAR));
my = myF + (1 - (1 - Math.pow(1 - rise, 3))) * R * .5;
const pulse = b >= 4 ? Math.exp(-((t / BEAT) % 1) * 3.2) : 0;
const gT = t - 12 * BAR, pa = pixels ? ss(3.3, 4.5, gT) : 0;
drawBg(w, pulse);
if (gT < 3.8) drawStars(w, gT, t - .1, false, 1);
drawConstellation(t, w);
drawShoots(w, dt);
drawLanterns(dt, true);
drawMoon(pa, pulse);
if (gT > 0 && pa < 1) drawStars(w, gT, t - .1, true, 1 - pa);
pose(t, w, state === "play");
drawBoy(boy); drawGirl(girl, w * 5);
drawLanterns(dt, false);
fireworks(t, b, dt);
drawClouds(dt);
}
function loop(now) { frame(now); if (!reduce) raf = requestAnimationFrame(loop); }
function reset() {
cancelAnimationFrame(raf);
stopMusic();
state = "rest"; cueIdx = 0; capTok++;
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
function start() {
if (state !== "rest" || locked || !photoOk) return;
before.hidden = true;
if (reduce) { state = "still"; requestAnimationFrame(frame); return; }
startMusic();
p0 = performance.now() + 120;
state = "play";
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
if (e.target === muteBtn || state === "rest") return;
if (state === "play" && (performance.now() - p0) / 1000 / BAR < 20.6) return;
const r = stage.getBoundingClientRect();
if (Math.hypot(e.clientX - r.left - mx, e.clientY - r.top - myF) <= R) secret();
});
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
