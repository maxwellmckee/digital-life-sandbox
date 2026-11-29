# Research scripts

Browser scripts behind findings in [RESEARCH.md](../../docs/RESEARCH.md) and [DIVISION.md](../../docs/DIVISION.md). Each
is evaluated in the open app; none is part of it, and none changes the saves folder.

| File | What it is |
|---|---|
| `fine-tracker.js` | The finer division check: follows particles on a 5-pixel grid, so it sees bodies of 300 particles up. Load it first |
| `fine-tracker-cases.js` | Made-up divisions and look-alikes for it. The suite's "Finer division check" runs them |
| `cut-by-hand.js` | Live control: cuts a specimen's largest body in two and sees whether the check notices |
| `rerun-specimens.js` | Runs saved specimens, pairs, slide sets and a fed slide under the check |
| `thread-conditions.js` | What does not split a thread: field, trail, broth, one response or the leak switched off |
| `thread-two-way.js` | What does: the exact thread in a new dish, with its response or its leak off, mutation on or off |
| `fed-matched.js`, `fed-spread-control.js` | FED against as-saved with equal particle counts, and the control for spread |
| `cell-detector-prototype.js` | The cell finder's research prototype (docs/RESEARCH.md, "Finding cells") |

**Running one.** Open a copy of the saves folder in the app, then evaluate `fine-tracker.js` and the script in the page
(for instance in the browser's console). Each script's first lines say which globals it reads:

- `window.ctlItems`: a Map from specimen name to its Archive item, built while the Archive is open with
  `new Map(DL.lib.specimens.map(x => [x.meta.name, x]))`.
- `window.saves`: an object from a slide's name to its parsed `.json` save (the FED scripts).
- `waitIdle`: `async () => { while (DL.arena.busy) await new Promise(r => setTimeout(r, 100)); }`.
- `window.SP`, `window.RR`, `window.FM` or `window.FW`: what to run, as described in the script.

Results are kept in `window.researchOut[name]`, and posted to `/upload/<name>` when the page's server takes uploads.

**Before comparing with the notes.** The notes' runs came from before KEEP carried faint chemicals (c5448c4) and before the
reaction field faded (0cc6c82). The scripts set `fade: 0`, so dishes behave as they then did, but a kept thread placed by
`thread-conditions.js` (its `new...` conditions) now multiplies, where it stayed one body then.
