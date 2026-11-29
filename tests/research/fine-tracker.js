/* Finer division check, for research (docs/RESEARCH.md, "Measuring again"; docs/DIVISION.md, section 6). A browser script,
   evaluated in the page. It defines window.FineTracker(width, height, places, options), whose update(positions, step) takes
   the dish's particle positions (four floats a particle, x below 0 when dead) and whose report() gives the splits it has
   judged, in stricter and stricter tiers. The suite runs its made-up cases (fine-tracker-cases.js), so it cannot quietly
   stop working. It is not used by the app, and changes nothing in a dish. */
(() => {
// A finer body tracker for research. Works on particle positions (4 floats each, x < 0 when dead) on a 5-pixel grid.
// Every particle slot remembers the body it last belonged to, so a body unseen for a count returns as itself, and two
// bodies that touch and part before they have been one for `fuse` steps keep their own identities.
const CELL = 5;
window.FineTracker = class {
  constructor(w, h, agents, opt = {}) {
    Object.assign(this, { w, h, agents, minMass: 60, minCell: 2, fuse: 2000, confirm: 2000 }, opt);
    this.gw = Math.ceil(w / CELL); this.gh = Math.ceil(h / CELL); this.N = this.gw * this.gh;
    this.id = new Int32Array(agents).fill(-1);
    this.bodies = new Map(); this.next = 1; this.splits = []; this.fusing = new Map(); this.fusions = []; this.step = -1;
  }
  blobs(pos) {
    const { gw, gh, N } = this, cnt = new Uint16Array(N), cellOf = new Int32Array(this.agents).fill(-1);
    for (let i = 0; i < this.agents; i++) {
      const x = pos[i * 4]; if (!(x >= 0)) continue;
      const c = Math.min(gh - 1, (pos[i * 4 + 1] / CELL) | 0) * gw + Math.min(gw - 1, (x / CELL) | 0);
      cellOf[i] = c; cnt[c]++;
    }
    const lab = new Int32Array(N).fill(-1), stack = new Int32Array(N), blobs = [];
    for (let s = 0; s < N; s++) {
      if (lab[s] >= 0 || cnt[s] < this.minCell) continue;
      const b = { mass: 0, cells: [], sx: 0, sy: 0 }, id = blobs.length;
      let top = 0; stack[top++] = s; lab[s] = id;
      while (top) {
        const p = stack[--top], x = p % gw, y = (p - x) / gw, m = cnt[p];
        b.mass += m; b.cells.push(p); b.sx += (x + .5) * m; b.sy += (y + .5) * m;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy, q = Y * gw + X;
          if (X < 0 || Y < 0 || X >= gw || Y >= gh || lab[q] >= 0 || cnt[q] < this.minCell) continue;
          lab[q] = id; stack[top++] = q;
        }
      }
      blobs.push(b);
    }
    return { lab, cellOf, blobs };
  }
  // Thickness: the radius of the largest disc that fits inside, over the radius of a disc of the same area. About 1 for a
  // disc of any size, low for a wall, a thread or a ring.
  thickness(b, lab, id) {
    const { gw, gh } = this, dist = new Map();
    let front = [], far = 0;
    const inside = q => lab[q] === id;
    for (const p of b.cells) {
      const x = p % gw, y = (p - x) / gw;
      if (x === 0 || y === 0 || x === gw - 1 || y === gh - 1 || !inside(p - 1) || !inside(p + 1) || !inside(p - gw) || !inside(p + gw)) { dist.set(p, 1); front.push(p); }
    }
    while (front.length) {
      const nextF = [];
      for (const p of front) { const d = dist.get(p); far = Math.max(far, d); for (const q of [p - 1, p + 1, p - gw, p + gw]) if (inside(q) && !dist.has(q)) { dist.set(q, d + 1); nextF.push(q); } }
      front = nextF;
    }
    return Math.max(0, far - .5) / Math.sqrt(b.cells.length / Math.PI);
  }
  update(pos, step) {
    const { lab, cellOf, blobs } = this.blobs(pos);
    const keep = blobs.map(b => b.mass >= this.minMass), tally = blobs.map(() => new Map()), total = new Map();
    for (let i = 0; i < this.agents; i++) {
      const c = cellOf[i]; if (c < 0) { continue; }
      const b = lab[c]; if (b < 0 || !keep[b]) continue;
      const k = this.id[i]; if (k < 0) continue;
      tally[b].set(k, (tally[b].get(k) || 0) + 1);
    }
    // Where most of each known body is now.
    const home = new Map();
    tally.forEach((t, b) => t.forEach((n, k) => { const h = home.get(k); if (!h || n > h[1]) home.set(k, [b, n]); }));
    const blobId = new Int32Array(blobs.length).fill(-1), first = this.step < 0;
    const guests = blobs.map(() => []);
    blobs.forEach((b, j) => {
      if (!keep[j]) return;
      const owners = [...tally[j]].filter(([k, n]) => home.get(k)[0] === j && n >= .2 * b.mass).sort((x, y) => y[1] - x[1]);
      const claim = owners.length ? owners : [...tally[j]].filter(([k]) => home.get(k)[0] === j).sort((x, y) => y[1] - x[1]).slice(0, 1);
      if (claim.length) { blobId[j] = claim[0][0]; guests[j] = claim.slice(1).map(x => x[0]); }
    });
    // Blobs that are no known body's home: a piece of the body most of its particles came from, or new.
    blobs.forEach((b, j) => {
      if (!keep[j] || blobId[j] >= 0) return;
      const top = [...tally[j]].sort((x, y) => y[1] - x[1])[0], k = this.next++;
      blobId[j] = k;
      const rec = { id: k, born: step, parent: null };
      if (top && !first && top[1] >= .3 * b.mass) {
        const P = this.bodies.get(top[0]), pm = P ? P.mass : 0;
        rec.parent = top[0];
        this.splits.push({ step, parent: top[0], child: k, childMass: b.mass, parentMassBefore: pm, share: pm ? b.mass / pm : 1, fused: P ? step - (P.lastFused ?? -1e9) < this.confirm : false, apart: 0, seen: 0, done: false });
      }
      this.bodies.set(k, { ...rec, mass: 0 });
    });
    // Bodies sharing a blob are fusing; after `fuse` steps as one, the guest's particles join the host for good.
    const now = new Set();
    blobs.forEach((b, j) => {
      if (blobId[j] < 0) return;
      for (const g of guests[j]) {
        const key = blobId[j] + ':' + g; now.add(key);
        if (!this.fusing.has(key)) this.fusing.set(key, step);
        if (step - this.fusing.get(key) >= this.fuse) {
          for (let i = 0; i < this.agents; i++) if (this.id[i] === g) this.id[i] = blobId[j];
          const H = this.bodies.get(blobId[j]), G = this.bodies.get(g);
          if (H) H.lastFused = step; if (G) G.gone = step;
          this.fusions.push({ step, into: blobId[j], gone: g }); this.fusing.delete(key); now.delete(key);
        }
      }
    });
    for (const k of [...this.fusing.keys()]) if (!now.has(k)) this.fusing.delete(k);
    const live = new Map();
    blobs.forEach((b, j) => {
      const k = blobId[j]; if (k < 0) return;
      const rec = this.bodies.get(k) || { id: k, born: step, parent: null };
      Object.assign(rec, { mass: b.mass, cx: b.sx / b.mass * CELL, cy: b.sy / b.mass * CELL, cells: b.cells.length, thick: this.thickness(b, lab, j), last: step });
      this.bodies.set(k, rec); live.set(k, { blob: j });
      for (const g of guests[j]) { const r = this.bodies.get(g); if (r) r.last = step; live.set(g, { blob: j }); }
    });
    // Particles take their blob's body, except those of a guest that is still fusing.
    for (let i = 0; i < this.agents; i++) {
      const c = cellOf[i];
      if (c < 0) { this.id[i] = -1; continue; }
      const b = lab[c]; if (b < 0 || !keep[b]) continue;
      if (this.id[i] !== blobId[b] && !guests[b].includes(this.id[i])) this.id[i] = blobId[b];
    }
    for (const s of this.splits) {
      if (s.done) continue;
      const a = live.get(s.parent), c = live.get(s.child);
      s.seen++; if (a && c && a.blob !== c.blob) s.apart++;
      if (step - s.step >= this.confirm) {
        const A = this.bodies.get(s.parent), C = this.bodies.get(s.child);
        s.done = true;
        s.lasts = !!(a && c) && a.blob !== c.blob && s.apart / s.seen >= .9;
        s.massA = a ? A.mass : 0; s.massC = c ? C.mass : 0; s.thickA = a ? +A.thick.toFixed(2) : null; s.thickC = c ? +C.thick.toFixed(2) : null;
        s.at = c ? [Math.round(C.cx), Math.round(C.cy)] : null;
      }
    }
    this.step = step; this.lastLive = live; this.lastLab = lab; this.lastBlobId = blobId;
    return live.size;
  }
  report(early = 5000) {
    const done = this.splits.filter(s => s.done), lasts = done.filter(s => s.lasts), noTouch = lasts.filter(s => !s.fused);
    const sized = noTouch.filter(s => Math.min(s.massA, s.massC) >= .15 * (s.massA + s.massC));
    const solid = sized.filter(s => s.thickA >= .45 && s.thickC >= .45);
    return { splits: this.splits.length, judged: done.length, lasts: lasts.length, notTouchAndPart: noTouch.length, sized: sized.length, solid: solid.length,
      solidEarly: solid.filter(s => s.step < early).length, solidLater: solid.filter(s => s.step >= early).length, fusions: this.fusions.length,
      list: solid.slice(0, 30).map(s => ({ step: s.step, parent: s.parent, child: s.child, share: +s.share.toFixed(2), massA: s.massA, massC: s.massC, thickA: s.thickA, thickC: s.thickC, at: s.at })) };
  }
};
})();

/* Where the other research scripts put their results: window.researchOut[name], and a POST to /upload/<name> on the page's
   own server when it takes them. */
window.researchSave = async (name, body) => {
  (window.researchOut ||= {})[name] = body;
  try { await fetch('/upload/' + name, { method: 'POST', body }); } catch { /* No such server: the copy above is enough. */ }
};
