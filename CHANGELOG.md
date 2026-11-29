# Changelog

What changed, newest first. Each entry is a commit on `main`.

## Unreleased

- **A kept body keeps its traces.** KEEP and PLACE carried only chemicals over 2% of what a body gives off. A trace that
  fades slowly can build up and matter, so one now also comes along if it is over 2% of the trail the body leaves. Of 42
  saved specimens, two kept ones change slightly. A check covers it.
- **The finer division check is in the repo**, with the scripts behind the latest findings and a README, in
  `tests/research`. The suite runs its made-up cases: it sees a body parting from 300 particles up and turns down seven
  look-alikes, and each of its four tests is needed by one of them.
- **The reaction field fades where no strain is.** It was meant to fade back to plain broth there, but it carried on by
  itself and filled dishes with a maze of lines and spots that belongs to no body. New dishes fade it. Dishes saved
  before open with the old rule and keep their field. Specimens with a field ask for a new test (TEST ALL); those
  without one keep their results. A check covers it.
- **Measured again (research).** A finer division check, tested on made-up bodies and on bodies cut
  by hand, was run over K-461, every saved specimen, 12 pairs and the earlier dishes, and the FED comparison was redone
  with matched cuts. K-461 never divided; no compact body was seen to grow and divide; most of FED's advantage is that
  its cuts are spread wider; and one specimen's threads become many. What splits them is a chemical they leak a trace of
  and flee, shown in both directions. Found along the way: KEEP and PLACE dropped a body's small emissions, and a reaction
  field did not fade where no strain is (both fixed). Details and figures: RESEARCH.md, "Measuring again" and "What splits a thread",
  and docs/DIVISION.md.
- **Corrections.** Several published claims about division, FED and the membrane prototype were wrong or overstated.
  They are fixed in the docs and help, and listed in RESEARCH.md, "Corrections (2026-11-28)".
- **The big picture.** docs/OVERVIEW.md explains the project in ten minutes: the rules of the game (bottom-up only),
  the process from growing to cutting to the dish, the rules particles follow today, where it stands and where it is
  headed, with links to the details. The README links it at the top.
- **One vocabulary in the docs.** The guide, research notes, design and world docs now use the words on screen:
  Incubator (not Arena), Archive and its ARCHIVE key (not Library), strain (not lineage or founder), specimen deck (not
  drawer) and slide for a saved organism. The guide no longer mentions the removed strain cap, and RESEARCH.md opens
  with how to read it: a notebook in order, where later sections supersede earlier ones.
- **The search for division in one place.** docs/DIVISION.md gathers every attempt to find or cause division, with
  pictures, and what each taught. The README gains the approach (grow, cut, stress-test, passing genes on) and a
  milestones table. Research pictures from this work are now in docs/research/.
- **A dish keeps the membrane prototype.** Saved with it on, a dish turns it back on when opened (MEMBRANES ON, and a
  MEMBRANES line on its card); any other dish and EMPTY turn it off, and specimen tests run without it.
- **Membrane prototype (research only, off).** Three particle-level rules in the Incubator, all at 0 and not on
  screen, so dishes run exactly as before: crowding shades regrowth, crowding blocks flow, and rim particles pump
  food inward at an energy cost (`ARENA.membrane`). Tried on fed specimens (the final, inward pump on four of
  them), no division or budding was seen (RESEARCH.md, "A membrane prototype").
- **Fixed:** two bodies that touched for a moment and parted again could be counted as a division. A body that has
  just absorbed another now cannot divide for 2,000 steps, and a body that runs into another counts as absorbed.
- **BIOLOGY: FED.** A fourth Microscope biology: living cells on a real broth, with the Incubator's food rules. Food
  regrows like sunlight and is the only energy; cells eat what they can digest (best in their sweet spot, and only in
  company), pay for living, divide and give their matter back when they die. A FOOD slider sets the broth, and a slide
  gets the same food per cell at every size. OFF, VEINS and CELLS run exactly as before. Whether cuts from FED slides
  do better in a dish is not settled: the first comparison did not match cut sizes (RESEARCH.md, "Breeding on real
  food").
- **Real divisions.** A strain's DIVISIONS now counts only a body becoming two that both live on: both pieces solid
  bodies rather than thin walls, the smaller holding at least 15% of the parent, and both alive and apart 2,000 steps
  later (the number waiting shows splits still being judged). The display says DIVISION and names the strain when one is
  confirmed. Bodies are now counted every 100 steps of the dish rather than twice a second, so a dish is judged the
  same way at any speed, with no cost to speed. Small bodies are too coarse on the grid to be judged. Research behind it:
  no division was seen that this check can judge (RESEARCH.md, "Looking for division").
- **A new dish waits for PLAY.** The Incubator no longer runs before anything is placed: a new dish waits, paused,
  while you place specimens, PLAY glows and the display reads PRESS SPACE TO START. EMPTY makes a new dish that
  waits again, and the Microscope and the Incubator each keep their own PLAY and PAUSE. The moment a new dish first
  runs, its picture as placed is kept in memory; its first save adds it as snapshot 0, so the Archive card plays the
  dish from its start. Dish cards now count SNAPSHOTS rather than SAVES.
- **Challenges set apart.** PATCHES, HUNTING and FOODS sit under CHALLENGES · OFF TO START in the settings. At 0 a
  challenge slider reads OFF, dimmed; moving it up lights it and the display says HUNTING ON or PATCHES ON.
  RANDOMIZE and DEFAULT now set only the four main sliders, as their help always said, so neither turns predators
  or patches on by surprise.
- **Fixed:** the readouts left of the dish ran into its tick ring (about 56 pixels in a 1,600-wide window, more in
  smaller ones). They now fill only the space left of the ring.
- **Gentler, richer dishes.** A side-by-side test of four versions found that the newest default dish shrank:
  dishes of fresh specimens fell to 8 to 19% of their places, and in one set predators, two foods and patchy food
  each did it alone. Why is not settled; more food did not stop it. New dishes now start with HUNTING 0, PATCHES 0 and ONE
  food (all still on their sliders), and food grows back half as fast again (0.009 instead of 0.006). Test dishes now
  hold 53 to 56% of their places at 20,000 steps, with every strain alive. Saved dishes and specimen tests get the same
  food as before, so they run exactly as they did (RESEARCH.md, "Why dishes grew sparse").
- **Specimen cards and a deck you fill yourself.** Every specimen in the Archive is now the same card: its picture
  through a porthole, a ridged grip and ring in the color of how it was made (slide cut, kept body, kept cell, wild
  cut), a genus coin, readouts (particles; species or strains with F for a field, such as 3F, or a cell's score; its
  type icon), and TRAVEL, HOLD and SIZE meters from its test. The Incubator's deck now holds only the specimens you
  choose: an empty slot at its bottom opens your collection, new cuts and keeps join it, PUT AWAY takes a card out
  without deleting it, and the deck is kept in `saves/deck.json`. Help covers each new part.
- **Predators (HUNTING).** Every particle carries a hunting gene from 0 to 1. Hunters digest food less well, are drawn
  to smells unlike their own and bite strangers they touch, keeping half of what they take; a particle surrounded by its
  kin is hard to bite. Kin are spared by a kin mark that every particle of a placed specimen shares and that drifts by
  mutation, like bacterial kin immunity. Placed particles start with their own hunting, mostly near 0, the same spread
  for every specimen. A HUNTING slider sets how much predation pays (0.5 for new dishes). Each particle now has a second
  gene record for hunting and its kin mark; dish files are version 2, and older ones open with no one hunting and run
  exactly as before. In a 100,000-step test, a strain that turned to hunting boomed and crashed, then three strains
  shared the dish for 70,000 steps with none taking over, in a much thinner dish (RESEARCH.md, "Predators").
- **Inherited cohesion.** Each particle carries its own homing and crowding, as multiples of HOMEOSTASIS, which start
  at 1 and mutate, so holding together can win or lose instead of being a fixed law. Strain stats show them. A kept body
  keeps them; kept specimens saved before open with both at 1, and dishes saved before run exactly as they did. Specimen
  test results from before ask for a new test, as the rules of a new dish changed. In 100,000-step tests the winning
  strain drifted toward holding together (homing 1.07, crowding 0.90), but the dish's structure matched fixed cohesion;
  20,000 steps turned out to be only one or two generations (RESEARCH.md, "Inherited cohesion").
- **Fixed:** placing a kept body wider than the dish at full size put down nothing while saying it had added particles;
  it is now placed in the middle.
- **Specimen tests and a BEHAVIOR line on every specimen card.** TEST (on a card) or TEST ALL (in the Archive's
  SPECIMENS) runs a specimen alone in a standard dish for 5,000 steps and sums up what it did in one sentence: its form
  (solid, ring, net, or split into pieces), how far it travels, how its size changes, and whether its reaction field
  spreads. It is measured from the dish, not read from the genes. The same line shows under the Incubator's deck. The
  dish in the Incubator is set aside during a test and put back exactly as it was.
- **Patchy, drifting food (PATCHES) and two kinds of food (FOODS).** Food can grow mostly in a few soft patches of
  sunlight that slowly circle the dish, with the same total, so moving pays again. With two foods, each in its own
  patches, every particle carries a diet gene from 0 (first food) to 1 (second); specialists digest their food better
  than generalists, so strains can live side by side on different foods. New dishes start with PATCHES 0.5 and two
  foods; saved dishes open with even food and one food and run exactly as before. Ideas and their status are now kept
  in docs/IDEAS.md.
- **Bodies last: digestion needs real company.** Dishes run for 25,000 to 50,000 steps were spreading into an even
  mush at every FOOD level, because selection lowered every strain's set point: a particle content at low density
  digested as well spread thin and shared its food with fewer. Cooperative digestion now never counts a set point below
  a minimum density of kin (5), so eating well needs real company. The default FOOD stays 0.75; RANDOMIZE draws it from
  0.75 up, since a dish at 0.6 lost a strain.
- **ECOSYSTEM gains STRUCTURE.** A fifth part measures whether the dish lives in separate bodies rather than an even
  mush (how much of it is packed into its densest tenth), so a steady, well-mixed mush no longer scores high.
- **ECOSYSTEM score.** Beside the dish, under STRAINS / BODIES / STEP: 0 to 100 over the last 3,000 steps, with four
  bars for its parts (COEXIST, PERSIST, EXCHANGE, BALANCE), multiplied so a dish needs all of them. It is computed from
  the census the dish already keeps, never changes the dish, is saved with it, and shows on its Archive card.
- **Energy only comes from food.** The Incubator had a leak: food cells shared out food using the previous step's
  eaters, so particles moving into fresh food took more than there was, and overdrawn food was rounded back up to zero.
  About 60% of what particles spent living came from nowhere. Each step, particles now report how much they can digest
  before each cell's food is shared among exactly them, and the dead return their matter within the same step. Every
  dish runs on the corrected energy, so saved dishes that grew on the leak change when opened (L-848 loses its rings).
  A test checks that energy only falls when no food grows back.
- **Food limits growth.** With energy conserved, food grows back at half the old rate, so food runs out before a dish
  fills its room: at FOOD 1 a dish of fresh specimens levels off at about 89% of its places, at the new default of 0.75
  about 68%, and at 0.6 about 54%. RANDOMIZE draws FOOD from 0.6 up. A dish saved before opens with its FOOD doubled (to
  at most 1), so it gets the same food it had.
- **No strain cap.** The rule that held each strain near the size it was placed at counted the whole strain across
  the dish, the one rule that looked beyond a single particle, so it is gone. Strains now grow as far as food and room
  allow. Runs of all eight saved dishes with it off kept their cells (docs/RESEARCH.md, "Which rules carry the cells"),
  and RANDOMIZE's ranges still keep every strain alive. Old dishes open as saved and carry on without it; the Incubator
  fingerprint test has a new recorded value. HOMEOSTASIS now sets only the particle rules.
- **Square pictures and films of the Incubator.** IMAGE, CLIP and RECORD save just the dish in its porthole, bezel
  and tick marks included, as a square; the readouts no longer appear in them.
- **The readouts beside the dish say what they are.** MOTES is now PARTICLES, like everywhere else, and each readout
  has a short line under it and a help card. Help cards were tightened, with the older words lineage and world
  replaced by strain and dish.
- **A steadier Incubator console.** Controls come first and live readouts after: CELLS and its list now sit below the
  settings sliders. The best-cells list keeps three slots of one height, so nothing below it moves as cells come and
  go, and while you point at it the list holds its order. Pointing at a slot lights its cell in the dish; cell labels
  stay inside the glass. The README shows the cells found in Consortium L-848.

## 2026-11-26

- **Find cells in the Incubator, keep them as specimens** (1ed840b). CELLS: SHOW boxes the cell-like structures that
  form in a dish, each with an EU or PR name and a score that rewards a closed wall, an inside that keeps its particles
  and keeps moving, bodies and strains inside, and age; a box turns green for an EU cell at 80% or more. The dish lists its three best cells, follows its
  cells whether or not they are shown, and keeps them with a saved dish. KEEP CELL files a cell as a specimen cut along
  its own outline. The KEEP ring is sized with the scroll wheel, and the CIRCLE row is gone. Clicking a strain row
  flips the deck to its card. REMOVE, above the deck, takes out the card in front.

## 2026-11-25

- **Show real dishes in the README's pictures** (f37c2c8).
- **Clean up: tests in the repo, one vocabulary, split docs, new pictures** (405afd7), with no change to how anything
  runs: the test suite moved into the repo (`tests/run.ps1`), the screen uses one set of names (Incubator, Archive,
  strain, deck) and the code keeps a glossary of its older ones, the README split into a front page, a guide, an
  architecture note and this changelog, the format upgrades sit in one section, and the old colour-word naming code is
  gone.
- Fixed: cutting the same body from an unsaved organism twice could file it twice; the menu's underline had a help
  label with no text.
- **Keep one Archive entry per dish, split the Archive into SLIDES and LIVING** (061a658). Saving a dish again updates
  its entry and adds a round snapshot that plays on hover; earlier separate saves of one dish fold together. SLIDES has
  a GRID / TREE switch; SPECIMENS and DISHES are grouped as LIVING. The Incubator lost its WORLD row, help works
  everywhere, and RANDOMIZE and DEFAULT set the dish's settings within safe ranges.
- **Name living things like lab strains, fix cropped cuts, frame recordings** (8558d47). Names such as
  "Reticulum T-182"; older names renamed once and kept. Long bodies keep both ends when cut; duplicate specimens are
  removed; Incubator recordings show the porthole and readouts.
- **Add larger Incubator dishes, zoom, and saved dishes in the Archive** (4958fe0). 1×, 1.5× and 2× dishes with
  specimens at true size, zoom and drag, copies down to a third, and whole dishes saved and reopened exactly.

## 2026-11-24

- **Carry a body's reaction field into the Incubator** (7f196ca).
- **Keep cut bodies whole in the Incubator, add CUT everywhere and a specimen deck** (610d5bb). A chemical of its own
  for each species, food that reaches dense bodies, strains that keep their size, and the bench's steadiness check.
- **Give each organism its own colors, add the SHAPE start, fix regrowing** (00ee65c).
- **Add a specimen drawer and placing many sized copies** (e4da10f).
- **Cut specimens along the bodies they hold** (d10fa3a).
- **Redesign the app as a culture lab with three rooms** (2c99f04).
- **Stop the Library from waiting forever on folder permission** (fbe753e).
- **Keep the Library and simulation from stalling, and name the GPU** (e6ceb77).
- **Make Arena homeostasis hold bodies together** (59d1851).
- **Make the Arena easier to use and measure individuals** (b6f3a6a).
- **Add the Arena and LIFE score version 2** (187fd2d).
- **Fix Library grid scrolling and hide removed saves from the tree** (20e3cfb).

## 2026-11-23

- **Make saves clearer: full-body saves, no duplicates, automatic names** (6fdfc23).
- **Fix stuck barriers and add an empty sandbox control** (93978d6).
- **Add structural inheritance and early-life systems** (07ac0d7).
- **Initial commit of Digital Life Sandbox** (1437501).
