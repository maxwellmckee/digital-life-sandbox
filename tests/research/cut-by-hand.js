/* Live control for the finer division check: settles a specimen, then cuts its largest body in two by hand. Needs
   fine-tracker.js, window.ctlItems and waitIdle (see README.md). */
(async () => {
// Live positive control: a specimen settles for 3,000 steps in a real dish, then its largest body is cut in two by hand
// (every particle right of its middle is moved 160 pixels right) and the dish runs on 3,000 steps. Does the finer check
// log it, and does the app's own? The trails are not moved, so some halves may not survive; their fate is reported.
const sleep = ms => new Promise(res => setTimeout(res, ms)), A = arena, out = [];
const census = async () => { for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); arenaCensus(true); await sleep(1); for (let i = 0; i < 300 && A.censusPending; i++) await sleep(5); };
const read = async () => new Float32Array(await readBack(A.sim.agentBuf, A.sim.q.agents * 16));
DL.pause();
for (const name of ['Amoeba K-461', 'Reticulum T-182 A', 'Reticulum C-389', 'Amoeba C-674', 'Favella C-156', 'Amoeba DF-203 A', 'Favella DF-555 A', 'Reticulum T-775 A']) {
  const r = { name };
  try {
    const item = window.ctlItems.get(name); if (!item) { out.push({ name, error: 'not found' }); continue; }
    const sp = item.specimen || await unpackSpecimen(await (await item.store.getFileHandle(item.key + '.dlspec')).getFile(), item.meta);
    DL.goRoom('incubator'); await sleep(50); await setDishSize('s'); await waitIdle();
    A.founders = []; A.rows = null; A.origin = null; A.dishId = null; A.seed = 7357;
    Object.assign(A.params, defaults(ARENA_PARAMS), { foods: 1, cohesion: 1, fade: 0 }); resetArena();
    await foundAt(sp, .5, .5, 1); await waitIdle(); A.nextCensusAt = 1e15; bodyCount.next = 1e15; A.founders[0].track = null;
    const t = new FineTracker(A.sim.q.w, A.sim.q.h, A.sim.q.agents);
    let at = 0; const count = async () => { t.update(await read(), at); await census(); };
    await count(); while (at < 3000) { await DL.arenaAdvance(100); at += 100; await count(); }
    const big = [...t.lastLive.keys()].map(k => t.bodies.get(k)).sort((a, b) => b.mass - a.mass)[0], pos = await read(), raw = new Uint32Array(pos.buffer);
    let moved = 0, stayed = 0;
    for (let i = 0; i < A.sim.q.agents; i++) if (t.id[i] === big.id && pos[i * 4] >= 0) { if (pos[i * 4] > big.cx) { pos[i * 4] = Math.min(pos[i * 4] + 160, A.sim.q.w - 2); moved++; } else stayed++; }
    device.queue.writeBuffer(A.sim.agentBuf, 0, pos);
    r.body = { id: big.id, mass: big.mass, thick: +big.thick.toFixed(2) }; r.cut = [stayed, moved];
    const before = t.splits.length, appBefore = A.founders[0].track.divisions;
    while (at < 6200) { await DL.arenaAdvance(100); at += 100; await count(); }
    r.fine = t.splits.slice(before).filter(s => s.step <= 3300 && s.done).map(s => ({ step: s.step, parent: s.parent, share: +s.share.toFixed(2), lasts: s.lasts, massA: s.massA, massC: s.massC, thickA: s.thickA, thickC: s.thickC }));
    r.fineSolid = t.report(0).list.filter(s => s.step <= 3300 && s.step > 3000).length;
    r.appDivisions = A.founders[0].track.divisions - appBefore; r.appSplits = A.founders[0].track.splits;
  } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); }
  A.nextCensusAt = 0; bodyCount.next = 0; out.push(r);
}
await researchSave('control.json', JSON.stringify(out));
return JSON.stringify(out);
})()
