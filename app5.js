"use strict";
function pluck(m, t, len, vol) {
const dur = 1.1 + len * .3, f = 440 * Math.pow(2, (m - 69) / 12);
const g = actx.createGain(), o = actx.createOscillator(), o2 = actx.createOscillator(), g2 = actx.createGain();
o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 3.01; g2.gain.value = .16;
g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
}
function startMusic() {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
try {
actx = new AC();
master = actx.createGain(); master.gain.value = muted ? 0 : .9; master.connect(actx.destination);
bus = actx.createGain();
const delay = actx.createDelay(), fb = actx.createGain(), wet = actx.createGain();
delay.delayTime.value = BEAT * .75; fb.gain.value = .24; wet.gain.value = .28;
bus.connect(master); bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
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
