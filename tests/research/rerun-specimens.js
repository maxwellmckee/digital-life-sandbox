/* Runs saved specimens, pairs, slide sets and a fed slide under the finer division check. Needs fine-tracker.js,
   window.RR (its jobs), window.ctlItems, window.saves and waitIdle (see README.md). */
(async () => {
// Runs dishes under the finer check. window.RR = { file, jobs: [...] }, each job one of
//   { spec: [names], steps, seed }            saved specimens placed together, alone or in pairs, at true size
//   { set: [slides], steps, seed }            four cut slides, two copies each at x0.4, as in the earlier checks
//   { fed: slide, steps, seed }               a slide regrown on FED, its best body cut, placed alone
// Every strain gets its own tracker. Counts every 100 steps.
const sleep = ms => new Promise(res => setTimeout(res, ms)), A = arena, V = window.RR, out = [];
const read = async () => new Float32Array(await readBack(A.sim.agentBuf, A.sim.q.agents * 16));
const spec = async name => { const it = window.ctlItems.get(name); if (!it) throw Error('no specimen ' + name); return it.specimen || await unpackSpecimen(await (await it.store.getFileHandle(it.key + '.dlspec')).getFile(), it.meta); };
async function fresh(seed) {
  DL.goRoom('incubator'); await sleep(50); await setDishSize('s'); await waitIdle();
  A.founders = []; A.rows = null; A.origin = null; A.dishId = null; A.seed = seed;
  Object.assign(A.params, defaults(ARENA_PARAMS), { foods: 1, cohesion: 1, fade: 0 }); resetArena();
}
DL.pause();
for (const job of V.jobs) {
  const r = { job }, t0 = performance.now();
  try {
    if (job.spec) {
      const sps = []; for (const n of job.spec) sps.push(await spec(n));
      await fresh(job.seed);
      const xs = sps.length === 1 ? [.5] : [.4, .6];
      for (let i = 0; i < sps.length; i++) { await foundAt(sps[i], xs[i], .5, 1); await waitIdle(); }
    } else if (job.set) {
      const sps = [];
      for (const n of job.set) { const d = window.saves[n]; await DL.arenaFromSave(d, d.name); await waitIdle(); await DL.benchCut(); await waitIdle(); await sleep(50); sps.push(A.placing); DL.cancelPlacing(); }
      await fresh(job.seed);
      const fs = []; for (let k = 0; k < 2; k++) for (let i = 0; i < sps.length; i++) { const p = openSpot(sps[i].radius * .4); fs[i] = await foundAt(sps[i], p.x, p.y, .4, fs[i] || null); await waitIdle(); }
    } else {
      const g = parseSave(window.saves[job.fed]); g.life = { ...lifeOf(g), mode: 'fed' };
      const sim = await growHidden(g, TILE, 6000); let sp; try { sp = await autoCut({ sim, g, name: job.fed + ' fed' }); } finally { destroySim(sim); }
      await fresh(job.seed); await foundAt(sp, .5, .5, 1); await waitIdle();
    }
    A.nextCensusAt = 1e15; bodyCount.next = 1e15;
    const q = A.sim.q, K = A.founders.length, tr = A.founders.map(() => new FineTracker(q.w, q.h, q.agents));
    r.placed = A.founders.map(f => f.placed); r.alive = [];
    for (let at = 0; ;) {
      const pos = await read();
      if (K === 1) tr[0].update(pos, at);
      else {
        const u = new Uint32Array(await readBack(A.genes, q.agents * 64));
        for (let k = 0; k < K; k++) { const p = pos.slice(); for (let i = 0; i < q.agents; i++) if ((u[i * 16 + 1] & 255) !== k) p[i * 4] = -1; tr[k].update(p, at); }
      }
      if (at % 5000 === 0) { let n = 0; for (let i = 0; i < q.agents; i++) if (pos[i * 4] >= 0) n++; r.alive.push([at, n, tr.map(t => t.lastLive.size)]); }
      if (at >= job.steps) break;
      await DL.arenaAdvance(100); at += 100;
    }
    r.reports = tr.map(t => t.report());
    r.lasting = tr.map(t => t.splits.filter(s => s.done && s.lasts && !s.fused).slice(0, 12).map(s => [s.step, s.parent, s.child, s.massA, s.massC, s.thickA, s.thickC, s.at]));
    r.seconds = Math.round((performance.now() - t0) / 1000);
  } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); }
  A.nextCensusAt = 0; bodyCount.next = 0;
  out.push(r);
  await researchSave(V.file + '.json', out.map(o => JSON.stringify(o)).join('\n'));
}
return 'done ' + out.length;
})()
