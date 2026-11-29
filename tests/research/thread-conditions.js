/* What does not split a thread: the same threads with the field, the trail or the broth changed, or a response or a leak
   switched off, in the dish they grew up in. Needs fine-tracker.js, window.SP, window.ctlItems and waitIdle (see
   README.md). */
(async () => {
// What splits a thread? A specimen runs alone to `start` (the app as it is). Then, for each thread and condition, the dish
// is put back exactly, every other particle removed, and one thing changed:
//   asis      nothing        fadefix   the reaction needs a strain's recipe, so the field fades where no strain is
//   nofield   field cleared  notrail   leftover trail cleared  fullfood  broth full everywhere
// and in a brand new dish with the kept thread: newplain (nothing), newfield (the old dish's field laid over it, as it is),
// newfieldfix (the same, with the fade fix).
const A = arena, V = window.SP, out = [], sleep = ms => new Promise(r => setTimeout(r, ms));
const read = async () => new Float32Array(await readBack(A.sim.agentBuf, A.sim.q.agents * 16));
let captured = null; saveSpecimen = async sp => { captured = sp; return null; };
const setFix = on => { A.params.fade = on ? 1 : 0; };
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
async function vShare() { const { gw, gh } = A.d, f = await readRegion(A.rd[0], 0, 0, gw, gh); let v = 0, n = 0; for (let k = 0; k < gw * gh; k++) { const x = k % gw, y = (k - x) / gw; if (Math.hypot((x + .5) / gw - .5, ((y + .5) / gh - .5) * gh / gw) > .5) continue; n++; if (f[k * 4 + 1] > .1) v++; } return +(v / n).toFixed(3); }
async function run(r, name) {
  A.nextCensusAt = 1e15; bodyCount.next = 1e15;
  const q = A.sim.q, u = new FineTracker(q.w, q.h, q.agents); r.track = [];
  for (let s = 0; ;) {
    const p = await read(); u.update(p, s);
    if (s % 1000 === 0) { let n = 0; for (let i = 0; i < q.agents; i++) if (p[i * 4] >= 0) n++; r.track.push([s, n, u.lastLive.size]); if (s % 5000 === 0) (r.v ||= []).push([s, await vShare()]); }
    if ([0, 3000, 8000, 25000].includes(s)) await shot(name, p, u, s);
    if (s >= V.after) break;
    await DL.arenaAdvance(100); s += 100;
  }
  A.nextCensusAt = 0; bodyCount.next = 0;
  r.report = u.report(0); delete r.report.list; r.lastingSized = u.splits.filter(s => s.done && s.lasts && !s.fused && Math.min(s.massA, s.massC) >= .15 * (s.massA + s.massC)).length;
}
DL.pause();
const finish = async () => researchSave(V.file + '.json', out.map(o => JSON.stringify(o)).join('\n'));
for (const d of V.dishes) {
  const it = window.ctlItems.get(d.spec), sp = it.specimen || await unpackSpecimen(await (await it.store.getFileHandle(it.key + '.dlspec')).getFile(), it.meta);
  await fresh(d.seed); setFix(false);
  await foundAt(sp, .5, .5, 1); await waitIdle(); A.nextCensusAt = 1e15; bodyCount.next = 1e15;
  const q = A.sim.q, t = new FineTracker(q.w, q.h, q.agents); let at = 0; t.update(await read(), 0);
  while (at < d.start) { await DL.arenaAdvance(100); at += 100; if (at >= d.start - 1000) t.update(await read(), at); }
  const pos0 = await read(); t.update(pos0, at + 1);
  const { lab, blobs } = t.blobs(pos0), gw = t.gw, gh = t.gh, params = { ...A.params };
  const pack = await packDish('split-test', true), raw = await new Blob(pack.parts).arrayBuffer(), meta = pack.meta, ids = t.id.slice();
  const oldField = await readRegion(A.rd[0], 0, 0, A.d.gw, A.d.gh);
  const pick = d.bodies || d.nearest.map(m => [...t.lastLive.keys()].map(k => t.bodies.get(k)).filter(b => b.thick < .6 && b.mass >= 700 && b.mass <= 2500).sort((a, b) => Math.abs(a.mass - m) - Math.abs(b.mass - m))[0].id);
  for (const bid of pick) {
    const body = t.bodies.get(bid), blob = t.lastBlobId.indexOf(bid);
    if (!body || blob < 0) { out.push({ spec: d.spec, seed: d.seed, bid, error: 'gone' }); await finish(); continue; }
    const cells = new Set(blobs[blob].cells); let R = 0; for (const p of cells) { const x = p % gw, y = (p - x) / gw; R = Math.max(R, Math.hypot((x + .5) * 5 - body.cx, (y + .5) * 5 - body.cy)); }
    // Distance from a point to the thread, in pixels, up to `reach`.
    const near = (px, py, reach) => { const cx = px / 5 | 0, cy = py / 5 | 0, m = Math.ceil(reach / 5) + 1; let best = 99; for (let dy = -m; dy <= m; dy++) for (let dx = -m; dx <= m; dx++) if (cells.has((cy + dy) * gw + cx + dx)) best = Math.min(best, Math.hypot(dx, dy) * 5); return best; };
    await putDish(meta, raw); Object.assign(A.params, params); arenaChemistry(); captured = null;
    await keepAt(body.cx / q.w, body.cy / q.h, Math.max(.03, (R + 12) / DISH_UNIT), d.spec, { inside: (px, py) => cells.has(Math.min(gh - 1, py / 5 | 0) * gw + Math.min(gw - 1, px / 5 | 0)), soft: (px, py) => Math.max(0, 1 - Math.max(0, near(px, py, 15) - 2.5) / 10) });
    const kept = captured;
    for (const cond of V.conds) {
      const r = { spec: d.spec, seed: d.seed, body: { id: bid, mass: body.mass, thick: +body.thick.toFixed(2) }, cond };
      try {
        if (cond.startsWith('new')) {
          await fresh(V.newSeed); setFix(cond === 'newfieldfix');
          await foundAt(kept, .5, .5, 1); await waitIdle(); A.nextCensusAt = 1e15; bodyCount.next = 1e15;
          if (cond !== 'newplain') {
            const cur = await readRegion(A.rd[0], 0, 0, A.d.gw, A.d.gh), f = cur.slice(), cell = q.w / A.d.gw, ox = q.w / 2 - body.cx, oy = q.h / 2 - body.cy;
            for (let y = 0; y < A.d.gh; y++) for (let x = 0; x < A.d.gw; x++) { const k = (y * A.d.gw + x) * 4, px = (x + .5) * cell, py = (y + .5) * cell; if (near(px - ox, py - oy, 45) > 25) { f[k] = oldField[k]; f[k + 1] = oldField[k + 1]; f[k + 2] = 0; f[k + 3] = 1; } }
            device.queue.writeTexture({ texture: A.rd[0] }, f, { bytesPerRow: A.d.gw * 16 }, [A.d.gw, A.d.gh]);
          }
        } else {
          await putDish(meta, raw); Object.assign(A.params, params); arenaChemistry(); setFix(cond === 'fadefix');
          const pos = await read(); let left = 0; for (let i = 0; i < q.agents; i++) if (pos[i * 4] >= 0) { if (ids[i] === bid) left++; else pos[i * 4] = -1; }
          device.queue.writeBuffer(A.sim.agentBuf, 0, pos); r.kept = left;
          if (['noleak', 'noflee', 'noflee1', 'noflee2'].includes(cond)) {
            const u = new Uint32Array(await readBack(A.genes, q.agents * 64));
            for (let i = 0; i < q.agents; i++) if (ids[i] === bid) { const o = i * 16; if (cond === 'noleak') { u[o + 8] = 0x3C00; u[o + 9] = 0; u[o + 10] = 0; } else if (cond === 'noflee') { u[o + 12] &= 0xFFFF; u[o + 13] = 0; u[o + 14] = 0; } else if (cond === 'noflee1') u[o + 12] &= 0xFFFF; else u[o + 13] &= 0xFFFF0000; }
            device.queue.writeBuffer(A.genes, 0, u);
          }
          if (cond === 'allclear' || cond === 'nofield') { const f = oldField.slice(), cell = q.w / A.d.gw; for (let y = 0; y < A.d.gh; y++) for (let x = 0; x < A.d.gw; x++) { const k = (y * A.d.gw + x) * 4; if (near((x + .5) * cell, (y + .5) * cell, 30) > 15) { f[k] = 1; f[k + 1] = 0; } } device.queue.writeTexture({ texture: A.rd[0] }, f, { bytesPerRow: A.d.gw * 16 }, [A.d.gw, A.d.gh]); }
          if (cond === 'allclear' || cond === 'notrail') for (const tex of [A.sim.trail[A.sim.cur], A.trailB[A.sim.cur]]) { const dta = await readRegion(tex, 0, 0, q.w, q.h); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (near(x, y, 15) > 10) { const k = (y * q.w + x) * 4; dta[k] = 0; dta[k + 1] = 0; dta[k + 2] = 0; } device.queue.writeTexture({ texture: tex }, dta, { bytesPerRow: q.w * 16 }, [q.w, q.h]); }
          if (cond === 'allclear' || cond === 'fullfood') { const tex = A.sim.field[A.fcur], dta = await readRegion(tex, 0, 0, A.d.gw, A.d.gh); for (let k = 1; k < dta.length; k += 4) dta[k] = 1; device.queue.writeTexture({ texture: tex }, dta, { bytesPerRow: A.d.gw * 16 }, [A.d.gw, A.d.gh]); }
        }
        await run(r, `sp-${d.seed}-${bid}-${cond}`);
      } catch (e) { r.exception = String(e && e.stack || e).slice(0, 300); A.nextCensusAt = 0; bodyCount.next = 0; }
      setFix(false); out.push(r); await finish();
    }
  }
}
return 'done ' + out.length;
})()
