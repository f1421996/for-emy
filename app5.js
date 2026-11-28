"use strict";
function setCap(txt) {
const k = ++capTok;
cap.classList.remove("on");
setTimeout(() => { if (k !== capTok) return; cap.textContent = txt; if (txt) cap.classList.add("on"); }, reduce ? 0 : 390);
}
function spawnLanterns() {
if (lanterns.length) return;
for (let i = 0; i < 11; i++) {
const far = i % 3 === 0;
lanterns.push({ x: W * (.06 + .88 * rnd()), y: H + 30 + rnd() * H * .9, s: (far ? 10 : 14 + rnd() * 10) * W / 368, v: (far ? 12 : 17 + rnd() * 12) * W / 368, t: rnd() * 9, ph: rnd() * TAU, far });
}
}
const CUES = [
[.02, () => { title.classList.add("off"); muteBtn.hidden = !actx; setCap("ليلة ما اتولدتي، القمر كان هلال عمره يومين…"); }],
[2.6 / BAR, () => { capTok++; counting = true; cap.setAttribute("aria-live", "off"); cap.classList.add("on"); }],
[3.25, () => { counting = false; cap.setAttribute("aria-live", "polite"); setCap("والليلة نزل مخصوص عشان عيد ميلادك."); }],
[4.5, () => setCap("والليلة دي، كله بيرقص.")],
[7.5, () => setCap("عشان في واحدة بتحب القمر والنجوم…")],
[10, () => setCap("اسمها مكتوب فوق في السما.")],
[11.05, () => setCap("فقطفلها منه نجمة.")],
[12, () => setCap("والنجوم قررت ترسمها على وش القمر.")],
[14.4, () => {
if (blowT !== null) return;
const canMic = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
blowBtn.hidden = !canMic;
setCap(canMic ? "اتمني أمنية… وانفخي الشمع." : "اتمني أمنية… ودوسي على التورتة.");
}],
[18.6, () => { if (blowT === null && !analyser) setCap("أو دوسي على التورتة تطفي الشمع."); }]
];
const POST = [
[.9, () => { greet.classList.add("on"); if (!reduce) volley(6); }],
[1.6, spawnLanterns],
[3.4, () => {
after.querySelectorAll(".r").forEach((el, i) => { el.style.animationDelay = (i * 300) + "ms"; });
after.hidden = false; after.classList.add("show");
}],
[16, () => { if (!secretOn) setCap("لسه في سر صغير مستخبي هنا…"); }],
[23, () => { if (!secretOn) setCap("جرّبي تدوسي على القمر."); }],
[31, () => { if (!secretOn) setCap(""); }]
];
function pluck(m, t, len, vol) {
const dur = 1.1 + len * .3, f = 440 * Math.pow(2, (m - 69) / 12);
const g = actx.createGain(), o = actx.createOscillator(), o2 = actx.createOscillator(), g2 = actx.createGain();
o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 3.01; g2.gain.value = .16;
g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
}
function initAudio() {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
try {
actx = new AC();
if (actx.state === "suspended") actx.resume();
master = actx.createGain(); master.gain.value = muted ? 0 : .9; master.connect(actx.destination);
bus = actx.createGain();
const delay = actx.createDelay(), fb = actx.createGain(), wet = actx.createGain();
delay.delayTime.value = BEAT * .75; fb.gain.value = .24; wet.gain.value = .28;
bus.connect(master); bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
} catch (err) { actx = null; bus = null; }
}
function scheduleMusic() {
if (!actx || !bus) return;
try {
const a0 = actx.currentTime + .12;
const tone = (m, beat, len, vol) => pluck(m, a0 + beat * BEAT, len, vol);
[[67, 74, 71, 74, 79, 74], [64, 71, 67, 71, 76, 71], [60, 67, 64, 67, 72, 67], [62, 69, 66, 69]]
.forEach((bar, i) => bar.forEach((m, j) => tone(m, i * 3 + j * .5, .5, .1)));
const MEL = [[-1, 74, .75], [-.25, 74, .25], [0, 76, 1], [1, 74, 1], [2, 79, 1], [3, 78, 2], [5, 74, .75], [5.75, 74, .25], [6, 76, 1], [7, 74, 1], [8, 81, 1], [9, 79, 2], [11, 74, .75], [11.75, 74, .25], [12, 86, 1], [13, 83, 1], [14, 79, 1], [15, 78, 1], [16, 76, 1], [17, 84, .75], [17.75, 84, .25], [18, 83, 1], [19, 79, 1], [20, 81, 1], [21, 79, 3]];
const CH = { G: [55, 59, 62], D: [50, 57, 60], C: [48, 60, 64] };
const BARS = ["GGG", "DDD", "DDD", "GGG", "GGG", "CCC", "GGD", "GGG"];
for (let r = 0; r < 2; r++) {
const base = 12 + r * 24;
MEL.forEach(([bt, m, len]) => { tone(m, base + bt, len, r ? .2 : .18); if (r) tone(m - 12, base + bt, len, .07); });
BARS.forEach((bar, i) => {
tone(CH[bar[0]][0], base + i * 3, 1, .11);
for (let q = 1; q < 3; q++) { const c = CH[bar[q]]; tone(c[1], base + i * 3 + q, 1, .05); tone(c[2], base + i * 3 + q, 1, .05); }
});
}
[67, 71, 74, 79, 83, 86, 91].forEach((m, i) => tone(m, 58 + i * .25, .5, .09));
tone(91, 60, 3, .14); tone(79, 60, 3, .1);
} catch (err) { actx = null; bus = null; }
}
function stopMusic() { if (actx) { try { actx.close(); } catch (err) { /* already closed */ } } actx = null; master = null; bus = null; }
