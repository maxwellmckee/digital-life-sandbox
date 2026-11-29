/* What splits a thread, in both directions: the exact thread in a truly new dish, with its response to the slow chemical
   off, its leak off, and mutation off. Needs fine-tracker.js, window.SP (dishes, conds, newSeed, after, file),
   window.ctlItems and waitIdle (see README.md). */
(async () => {
// Two-way test of the waste idea. The exact thread (its own particles and genes, not KEEP's copy) goes into a truly new dish:
// full food, no field, no trail, at the middle. It is placed into a dish whose chemistry was set by its own specimen.
//   newexact    the thread as it is       newnoflee1  its response to chemical 1 set to 0
//   newnoleak   its leak of chemicals 1 to 5 set to 0 (mutation brings it back)
//   newd0       as it is, gene drift off   newnoleakd0  no leak, gene drift off      newd0keep  newd0 but with the leak of chemical 1 raised x3
const A = arena, V = window.SP, out = [], sleep = ms => new Promise(r => setTimeout(r, ms));
const read = async () => new Float32Array(await readBack(A.sim.agentBuf, A.sim.q.agents * 16));
async function fresh(seed) {
  DL.goRoom('incubator'); await sleep(50); await setDishSize('s'); await waitIdle();
  A.founders = []; A.rows = null; A.origin = null; A.dishId = null; A.seed = seed;
  Object.assign(A.params, defaults(ARENA_PARAMS), { foods: 1, cohesion: 1, fade: 0 }); resetArena();
}
async function shot(name, pos, t, s) {
  const W = A.sim.q.w, H = A.sim.q.h, S = 300, px = await renderPixels([{ sim: A.sim, genome: arenaGenome, rect: null }], W, H);
  const full = new OffscreenCanvas(W, H); full.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  const c = new OffscreenCanvas(S * 2 + 4, S), g = c.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, c.width, S); g.drawImage(full, (W - H) / 2, 0, H, H, 0, 0, S, S); g.fillStyle = '#000'; g.fillRect(S + 4, 0, S, S);
  const k = S / H; for (let i = 0; i < t.agents; i++) { const x = pos[i * 4]; if (!(x >= 0)) continue; const id = t.id[i]; g.fillStyle = id < 0 ? '#555' : `hsl(${(id * 137.508) % 360} 85% 60%)`; g.fillRect(S + 4 + (x - (W - H) / 2) * k, pos[i * 4 + 1] * k, 1.6, 1.6); }
  g.font = 'bold 12px sans-serif'; g.fillStyle = '#ff0'; g.fillText(name + ' +' + s + ' : ' + t.lastLive.size + ' bodies', 5, 13);
  await researchSave(name + '-' + String(s).padStart(5, '0') + '.webp', await c.convertToBlob({ type: 'image/webp', quality: .88 }));
}
const un6 = (u, o) => unpack6(u, o);
async function run(r, name) {
  A.nextCensusAt = 1e15; bodyCount.next = 1e15;
  const q = A.sim.q, u = new FineTracker(q.w, q.h, q.agents); r.track = []; r.leak = [];
  for (let s = 0; ;) {
    const p = await read(); u.update(p, s);
    if (s % 1000 === 0) { let n = 0; for (let i = 0; i < q.agents; i++) if (p[i * 4] >= 0) n++; r.track.push([s, n, u.lastLive.size]); }
    if (s % 5000 === 0) { const gu = new Uint32Array(await readBack(A.genes, q.agents * 64)); let m = 0, e1 = 0, r1 = 0; for (let i = 0; i < q.agents; i++) if (p[i * 4] >= 0) { m++; e1 += un6(gu, i * 16 + 8)[1]; r1 += un6(gu, i * 16 + 12)[1]; } r.leak.push([s, +(e1 / Math.max(1, m)).toFixed(4), +(r1 / Math.max(1, m)).toFixed(3)]); }
    if ([0, 3000, 8000, 25000].includes(s)) await shot(name, p, u, s);
    if (s >= V.after) break;
    await DL.arenaAdvance(100); s += 100;
  }
  A.nextCensusAt = 0; bodyCount.next = 0;
  r.lastingSized = u.splits.filter(s => s.done && s.lasts && !s.fused && Math.min(s.massA, s.massC) >= .15 * (s.massA + s.massC)).length;
}
DL.pause();
const finish = async () => researchSave(V.file + '.json', out.map(o => JSON.stringify(o)).join('\n'));
for (const d of V.dishes) {
  const it = window.ctlItems.get(d.spec), sp = it.specimen || await unpackSpecimen(await (await it.store.getFileHandle(it.key + '.dlspec')).getFile(), it.meta);
  await fresh(d.seed); await foundAt(sp, .5, .5, 1); await waitIdle(); A.nextCensusAt = 1e15; bodyCount.next = 1e15;
  const q = A.sim.q, t = new FineTracker(q.w, q.h, q.agents); let at = 0; t.update(await read(), 0);
  while (at < d.start) { await DL.arenaAdvance(100); at += 100; if (at >= d.start - 1000) t.update(await read(), at); }
  const pos0 = await read(); t.update(pos0, at + 1); const ids = t.id.slice();
  const agentsAll = new Uint32Array(await readBack(A.sim.agentBuf, q.agents * 16)), genesAll = new Uint32Array(await readBack(A.genes, q.agents * 64)), genesBAll = new Uint32Array(await readBack(A.genesB, q.agents * 16));
  const trailA = await readRegion(A.sim.trail[A.sim.cur], 0, 0, q.w, q.h);
  for (const bid of d.bodies) {
    const body = t.bodies.get(bid); if (!body || t.lastBlobId.indexOf(bid) < 0) { out.push({ seed: d.seed, bid, error: 'gone' }); await finish(); continue; }
    const mine = []; for (let i = 0; i < q.agents; i++) if (pos0[i * 4] >= 0 && ids[i] === bid) mine.push(i);
    for (const cond of V.conds) {
      const r = { spec: d.spec, seed: d.seed, body: { id: bid, mass: body.mass }, cond, n: mine.length };
      try {
        await fresh(V.newSeed); await foundAt(sp, .5, .5, 1); await waitIdle();
        if (cond.includes('d0')) A.params.drift = 0;
        const N = q.agents, ag = new Float32Array(N * 4), au = new Uint32Array(ag.buffer), gn = new Uint32Array(N * 16), gb = new Uint32Array(N * 4), r0 = mulberry(V.newSeed + 7);
        for (let i = 0; i < N; i++) { ag[i * 4] = ag[i * 4 + 1] = -1; au[i * 4 + 3] = r0(); }
        const dx = q.w / 2 - body.cx, dy = q.h / 2 - body.cy;
        mine.forEach((i, j) => {
          ag[j * 4] = pos0[i * 4] + dx; ag[j * 4 + 1] = pos0[i * 4 + 1] + dy; ag[j * 4 + 2] = pos0[i * 4 + 2]; au[j * 4 + 3] = agentsAll[i * 4 + 3];
          gn.set(genesAll.subarray(i * 16, i * 16 + 16), j * 16); gb.set(genesBAll.subarray(i * 4, i * 4 + 4), j * 4);
          const o = j * 16;
          if (cond.includes('noflee1')) gn[o + 12] &= 0xFFFF;
          if (cond.includes('noleak')) { gn[o + 8] = 0x3C00; gn[o + 9] = 0; gn[o + 10] = 0; }
        });
        device.queue.writeBuffer(A.sim.agentBuf, 0, ag); device.queue.writeBuffer(A.genes, 0, gn); device.queue.writeBuffer(A.genesB, 0, gb);
        // Trail under the thread only (its own strain's deposits), nothing else; plain broth for field; full food (as new).
        const { gw, gh } = A.d, broth = new Float32Array(gw * gh * 4); for (let k = 0; k < gw * gh; k++) { broth[k * 4] = 1; broth[k * 4 + 3] = 1; }
        for (const tex of A.rd) device.queue.writeTexture({ texture: tex }, broth, { bytesPerRow: gw * 16 }, [gw, gh]);
        // Clear the trail maps, then set the thread's own trail near it.
        const enc = device.createCommandEncoder(); for (const view of [...A.sim.trailViews, ...A.trailBViews]) enc.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }] }).end(); device.queue.submit([enc.finish()]);
        A.sim.step = 0; A.sim.cur = 0;
        await run(r, `sq-${d.seed}-${bid}-${cond}`);
      } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); A.nextCensusAt = 0; bodyCount.next = 0; }
      out.push(r); await finish();
    }
  }
}
return 'done ' + out.length;
})()
