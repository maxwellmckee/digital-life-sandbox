/* Made-up divisions and look-alikes for the finer division check (fine-tracker.js), so what it can see is known before it
   is trusted. Returns { positives, negatives }: each case's counts in the four tiers (lasting, not touch-and-part, sized,
   solid). The suite's "Finer division check" asserts them. */
window.fineTrackerCases = () => {
// Sensitivity: made-up particles. Positives: a disc of n particles and radius r that parts into two over 1,000 steps and
// stays apart, at many sizes, some with the child unseen for one count. Negatives: a wall breaking, a speck shed, a split
// that rejoins, two bodies that touch and part, two that join for long and then part, a half that dies, and a steady disc.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const W = 1920, H = 1080, EVERY = 100;
const disc = (n, cx, cy, r) => Array.from({ length: n }, () => { const a = rnd() * 6.283, d = r * Math.sqrt(rnd()); return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; });
const line = (n, x0, x1, y, t) => Array.from({ length: n }, () => [x0 + rnd() * (x1 - x0), y + (rnd() - .5) * t]);
const run = (frames, opt) => {
  const agents = 8000, t = new FineTracker(W, H, agents, opt);
  frames.forEach((pts, i) => { const pos = new Float32Array(agents * 4).fill(-1); pts.forEach((p, k) => { if (p) { pos[k * 4] = p[0]; pos[k * 4 + 1] = p[1]; } }); t.update(pos, i * EVERY); });
  return t.report();
};
const T = 45, jig = p => p && [p[0] + (rnd() - .5) * 2, p[1] + (rnd() - .5) * 2];
const out = { positives: {}, negatives: {} };
for (const [n, r] of [[80, 5], [150, 6], [300, 8], [300, 12], [600, 10], [1000, 15], [2000, 20], [4000, 35], [6000, 60]]) for (const gap of [false, true]) {
  const base = disc(n, 900, 500, r), half = base.map(p => p[0] < 900);
  const frames = Array.from({ length: T }, (_, f) => base.map((p, i) => {
    const k = Math.max(0, Math.min(1, (f - 5) / 10)) * (r * 1.4 + 14);
    if (gap && f === 20 && !half[i] && i % 5) return null; // The child thins below sight for one count.
    return jig([p[0] + (half[i] ? -k : k), p[1]]);
  }));
  const q = run(frames);
  out.positives[`${n} particles, radius ${r}${gap ? ', unseen one count' : ''}`] = [q.lasts, q.notTouchAndPart, q.sized, q.solid];
}
const wall = line(1500, 600, 1200, 500, 8);
out.negatives.wall = run(Array.from({ length: T }, (_, f) => wall.map(p => f > 5 && Math.abs(p[0] - 900) < 25 ? [p[0] < 900 ? p[0] - 25 : p[0] + 25, p[1]] : p)));
const big = disc(3000, 900, 500, 30);
out.negatives.speck = run(Array.from({ length: T }, (_, f) => big.map((p, i) => i < 150 && f > 5 ? [1000 + (p[0] - 900) * .25, 500 + (p[1] - 500) * .25] : jig(p))));
out.negatives.rejoins = run(Array.from({ length: T }, (_, f) => big.map(p => { const k = f > 5 && f < 15 ? 30 : 0; return [p[0] + (p[0] < 900 ? -k : k), p[1]]; })));
const A = disc(1500, 860, 500, 22), B = disc(1500, 960, 500, 22);
out.negatives.touchAndPart = run(Array.from({ length: T }, (_, f) => [...A.map(p => [p[0] + (f > 4 && f < 9 ? 28 : 0), p[1]]), ...B.map(p => [p[0] + (f > 4 && f < 9 ? -28 : 0), p[1]])]));
// Joined as one for 2,500 steps, long enough to count as one body, then parted: one body becoming two that were two.
out.negatives.joinedThenParted = run(Array.from({ length: 60 }, (_, f) => [...A.map(p => [p[0] + (f > 3 && f < 29 ? 28 : 0), p[1]]), ...B.map(p => [p[0] + (f > 3 && f < 29 ? -28 : 0), p[1]])]));
out.negatives.halfDies = run(Array.from({ length: T }, (_, f) => big.map(p => f > 14 && p[0] >= 900 ? null : [p[0] + (f > 5 ? (p[0] < 900 ? -30 : 30) : 0), p[1]])));
out.negatives.steady = run(Array.from({ length: T }, () => big.map(jig)));
for (const k in out.negatives) { const q = out.negatives[k]; out.negatives[k] = [q.lasts, q.notTouchAndPart, q.sized, q.solid]; }
return out;
};
