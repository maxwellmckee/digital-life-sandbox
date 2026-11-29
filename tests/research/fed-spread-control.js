/* The spread control for fed-matched.js: the as-saved slide cut at the fed cut's radius and thinned to the same count.
   Needs window.FW (jobs, n, file), window.saves and waitIdle (see README.md). */
(async () => {
// The spread control for the matched FED test: the unfed slide again, cut with the fed cut's own radius at its densest
// spot, then thinned at random to exactly the same number of particles, with its trail thinned to match (as the app thins
// a dense specimen). Run alone for 10,000 steps on the same dish seed.
const sleep = ms => new Promise(res => setTimeout(res, ms)), A = arena, V = window.FW, out = [];
const census = async () => { for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); arenaCensus(false); await sleep(1); for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); };
async function fresh(seed) {
  DL.goRoom('incubator'); await sleep(50); await setDishSize('s'); await waitIdle();
  A.founders = []; A.rows = null; A.origin = null; A.dishId = null; A.seed = seed;
  Object.assign(A.params, defaults(ARENA_PARAMS), { foods: 1, cohesion: 1, fade: 0 }); resetArena();
  A.nextCensusAt = 1e15; bodyCount.next = 1e15;
}
DL.pause();
for (const [name, off, radius] of V.jobs) {
  const r = { name, off, radius };
  try {
    const g = parseSave(window.saves[name]); g.seed = (g.seed + off * 7919) >>> 0; g.body = null;
    const sim = await growHidden(g, TILE, 6000); let sp;
    try {
      const q = sim.q, pos = new Float32Array(await readBack(sim.agentBuf, q.agents * 16)), { counts } = densityGrid(pos, q), c = densestCircle(q, counts, radius);
      sp = await cutFrom({ sim, g, name: name + ' wide', pos }, { circle: true, cx: c.cx, cy: c.cy, R: radius * q.h, shrink: 1, motes: 1 });
    } finally { destroySim(sim); }
    r.found = sp.agents.dx.length;
    const keep = Math.min(1, V.n / r.found);
    if (keep < 1) {
      let s = 12345 + off; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const idx = Array.from({ length: r.found }, (_, i) => i); for (let i = 0; i < V.n; i++) { const j = i + (rnd() * (r.found - i) | 0); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const pick = idx.slice(0, V.n).sort((a, b) => a - b), a = sp.agents, take = arr => arr.constructor.from(pick, i => arr[i]);
      const mult = a.mult && Float32Array.from({ length: pick.length * 4 }, (_, m) => a.mult[pick[m >> 2] * 4 + (m & 3)]);
      sp.agents = { dx: take(a.dx), dy: take(a.dy), angle: take(a.angle), rng: take(a.rng), kind: take(a.kind), mult };
      sp.counts = [0, 0, 0]; for (const k of sp.agents.kind) sp.counts[k]++;
      for (let i = 0; i < sp.crop.data.length; i += 4) for (let c = 0; c < 3; c++) sp.crop.data[i + c] *= keep;
    }
    r.cut = sp.agents.dx.length;
    await fresh(5000 + off); await foundAt(sp, .5, .5, 1); await waitIdle();
    r.placed = A.founders[0].placed; r.at = {};
    for (let at = 0; at < 10000;) { await DL.arenaAdvance(500); at += 500; await census(); const n = A.census.total; r.low = Math.min(r.low ?? 1e9, n); if ([1000, 2500, 5000, 10000].includes(at)) r.at[at] = n; }
  } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); }
  A.nextCensusAt = 0; bodyCount.next = 0; out.push(r);
  await researchSave(V.file + '.json', out.map(o => JSON.stringify(o)).join('\n'));
}
return 'done ' + out.length;
})()
