/* FED against as-saved, with cuts matched to an exact particle count. Needs window.FM (names, seeds, n, file),
   window.saves and waitIdle (see README.md). */
(async () => {
// FED with matched cuts. For each slide in FM.names and growth seed offset in FM.seeds: regrow 6,000 steps at Batch-tile
// size unfed (its own biology) and fed, cut a circle on the densest spot holding exactly FM.n agents, and (1) run each
// alone for 10,000 steps, (2) run both in one dish at mirrored spots, swapping sides by seed. Same dish seed per pair.
const sleep = ms => new Promise(res => setTimeout(res, ms)), A = arena, V = window.FM, out = [];
const census = async () => { for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); arenaCensus(false); await sleep(1); for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); };
const aliveOf = pos => { let a = 0; for (let i = 0; i < pos.length; i += 4) if (pos[i] >= 0) a++; return a; };
async function matched(sim, g, name) {
  const q = sim.q, pos = new Float32Array(await readBack(sim.agentBuf, q.agents * 16)), alive = aliveOf(pos);
  if (alive < V.n) return { alive, sp: null, why: 'too few agents' };
  const { counts } = densityGrid(pos, q), c0 = densestCircle(q, counts, .12), d = [];
  for (let i = 0; i < pos.length; i += 4) if (pos[i] >= 0) d.push((pos[i] - c0.cx) ** 2 + (pos[i + 1] - c0.cy) ** 2);
  d.sort((a, b) => a - b);
  const R = Math.sqrt(d[V.n - 1]) + 1e-3;
  if (R > .4 * q.h) return { alive, sp: null, why: 'too sparse (radius ' + (R / q.h).toFixed(2) + ')' };
  const sp = await cutFrom({ sim, g, name, pos }, { circle: true, cx: c0.cx, cy: c0.cy, R, shrink: 1, motes: V.n });
  return { alive, sp, radius: +(R / q.h).toFixed(3), cut: sp?.agents.dx.length };
}
async function fresh(seed) {
  DL.goRoom('incubator'); await sleep(50); await setDishSize('s'); await waitIdle();
  A.founders = []; A.rows = null; A.origin = null; A.dishId = null; A.seed = seed;
  Object.assign(A.params, defaults(ARENA_PARAMS), { foods: 1, cohesion: 1, fade: 0 }); resetArena();
  A.nextCensusAt = 1e15; bodyCount.next = 1e15;
}
DL.pause();
for (const name of V.names) for (const off of V.seeds) {
  const r = { name, off }, sps = {};
  try {
    for (const how of ['unfed', 'fed']) {
      const g = parseSave(window.saves[name]); g.seed = (g.seed + off * 7919) >>> 0; g.body = null;
      if (how === 'fed') g.life = { ...lifeOf(g), mode: 'fed' };
      const sim = await growHidden(g, TILE, 6000);
      try { const m = await matched(sim, g, name + ' ' + how); sps[how] = m.sp; r[how] = { slideAlive: m.alive, radius: m.radius, cut: m.cut, why: m.why }; } finally { destroySim(sim); }
    }
    const seed = 5000 + off;
    for (const how of ['unfed', 'fed']) if (sps[how]) {
      await fresh(seed); await foundAt(sps[how], .5, .5, 1); await waitIdle();
      r[how].placed = A.founders[0].placed; r[how].at = {};
      for (let at = 0; at < 10000;) { await DL.arenaAdvance(500); at += 500; await census(); const n = A.census.total; r[how].low = Math.min(r[how].low ?? 1e9, n); if ([1000, 2500, 5000, 10000].includes(at)) r[how].at[at] = n; }
    }
    if (sps.unfed && sps.fed) {
      await fresh(seed + 100);
      const xs = off % 2 ? [.62, .38] : [.38, .62];
      await foundAt(sps.unfed, xs[0], .5, 1); await waitIdle(); await foundAt(sps.fed, xs[1], .5, 1); await waitIdle();
      r.duel = { placed: A.founders.map(f => f.placed), at: {} };
      for (let at = 0; at < 10000;) { await DL.arenaAdvance(1000); at += 1000; await census(); if ([2000, 5000, 10000].includes(at)) r.duel.at[at] = A.census.counts.slice(0, 2); }
    }
  } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); }
  A.nextCensusAt = 0; bodyCount.next = 0;
  out.push(r);
  await researchSave(V.file + '.json', out.map(o => JSON.stringify(o)).join('\n'));
}
return 'done ' + out.length;
})()
