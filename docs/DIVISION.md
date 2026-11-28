# The search for division

Reproduction is the one hallmark of life the sandbox does not show yet at the level of whole bodies. Particles divide
all the time, but no body has been seen to become two that both live on, as far as the current check can judge. This
page gathers every attempt to find or cause that: what was tried, what happened, and what it taught. The measurements
behind each step are in [RESEARCH.md](RESEARCH.md), linked at each heading.

> **Corrected on 2026-11-28.** An earlier version said Amoeba K-461's core split in two, that cores split but bodies
> never part, and that fed specimens mostly kept their size. The data does not support those. What was wrong, and why,
> is listed in [Corrections](RESEARCH.md#corrections-2026-11-28).

## How a division is judged

When one body becomes two, it is usually not reproduction: a thin bridge breaks and rejoins, a network's walls come
apart, or two bodies touch and part again. So a split only counts as a **division** if:

- both pieces are **solid bodies**, not thin walls or threads (at least 20% of each piece's squares are fully inside it);
- the smaller piece holds **at least 15%** of the parent, so shedding a speck does not count;
- both pieces **live on, apart, for 2,000 steps**;
- the parent has **not absorbed another body in the last 2,000 steps**, so two bodies touching and parting is not one dividing.

The Incubator applies these tests itself, counting bodies every 100 steps at any speed. A strain's DIVISIONS shows only
real ones, and the display says DIVISION when one is confirmed. A check in the test suite runs made-up bodies through
every case above.

**What it cannot see.** Bodies are drawn on a grid of 20-pixel squares, and solidity counts squares whose four
neighbors are all in the body. A body of three or four squares has none, and even a 3×3 block scores 0.11, so small
compact bodies fail the solidity test whatever they do. A split is also missed if a piece drops below the tracker's
smallest body for one count and comes back under a new number. "None" below means none this check can judge.

## 1. Most "divisions" were walls breaking ([Looking for division](RESEARCH.md#looking-for-division))

The old count credited a strain with a division whenever one of its bodies became two. Tracked more carefully, set a's
membrane strain logged 12 lasting splits over 30,000 steps. Body maps around a few of them showed stretches of a
membrane network coming apart as it rearranged, and in a 20,000-step rerun the solidity test rejected all 8 lasting
ones. Across two four-strain dishes and eight saved specimens run alone, the check found **no division**.

**Amoeba K-461 is an open case.** Its middle figure eight, two cores in one halo, was there at step 100, so it is not
a division. Its top body began as one long rod; by step 4,000 the tracker saw two bodies there, a dot and a streak,
and they were still two at step 28,000 and one by 36,000. The check logged no lasting split, and at step 4,000 the smaller
covered about three squares, too few to pass. K-461 carries reaction fields, so its halos may be the field rather than
particles; that was not measured. It needs watching from its first step with a finer grid.

<p align="center"><img src="research/division-search-k461-and-walls.webp" alt="Left: Amoeba K-461 at steps 4,000, 12,000 and 40,000: a halo holding a dot and a streak, later two round cores, and below it a figure-eight halo with two cores throughout. Right: a four-strain dish and the tracker's map of its membrane strain's bodies, which are stretches of network wall" width="100%"></p>

## 2. Grown on real food, no division seen ([Breeding on real food](RESEARCH.md#breeding-on-real-food-fed))

BIOLOGY: FED gives the Microscope the Incubator's food rules. Cuts from all 34 saved slides, regrown with and without
it, were run alone in a dish, once each. Half of the fed cuts ended larger (16 of 32), 4 smaller, but the cuts were not
matched in size, so this does not show how much FED helps. The check found no division in either.

<p align="center"><img src="research/fed-slides-and-their-cuts.webp" alt="Four slides as saved and on FED, each beside its cut alone in a dish after 10,000 steps: the fed cuts grow into chambered bodies, honeycomb networks and lace where the saved ones shrank to scraps or threads" width="100%"></p>

## 3. The figure eight was fusion, not fission ([Breeding on real food](RESEARCH.md#breeding-on-real-food-fed))

Fed Bold Azure Islands ended as two ringed cells joined in a figure eight, which looked like a division under way.
Watched for 60,000 steps on three seeds (pictured on one), two dense cores already apart at step 5,000 merged into one
tracked body by 35,000 to 40,000 steps, with both cores still inside it. The blue halo around them may be the
specimen's reaction field; the tracker's bodies cover only the cores until they merge.

<p align="center"><img src="research/fed-pair-fusing.webp" alt="Fed Bold Azure Islands from step 5,000 to 60,000 beside the tracker's map of its bodies: two cores, two halos pressing into a figure eight, then one body with both cores inside" width="80%"></p>

One run logged a division in this pair. Six pictures around it show no change, so the cores most likely touched for one
count, read as one body, then as two again. That is why the fourth test above exists.

<p align="center"><img src="research/touch-and-part.webp" alt="The fed pair at six steps around the logged division: the same two cores in one halo throughout" width="60%"></p>

## 4. Slower food flow ([Breeding on real food](RESEARCH.md#breeding-on-real-food-fed))

A real cell is fed through its surface but eats with its whole volume, so the bigger it grows the hungrier its middle,
which is one reason cells divide. In one specimen on one seed, the food deep inside bodies was about a quarter to just over half of the open broth's.
Slowing the flow made them grow more slowly, and the check found no division.

## 5. A membrane prototype ([A membrane prototype](RESEARCH.md#a-membrane-prototype))

In the dish, sunlight regrows food everywhere, including inside bodies, which may be why slower flow changed little. A
prototype added three particle-level rules (off unless switched on for research): crowding shades
regrowth, crowding blocks flow so a dense rim acts like a wall, and rim particles pump food inward at an energy cost.
The first pump, which wrongly fed the rim itself, ran on six fed specimens; the corrected inward pump ran on four of
them. The check found **no division**. Shading left every specimen smaller; blocking killed one and shrank the rest; in
the specimens that can be compared, the inward pump did not clearly raise the food inside bodies above blocking alone.

The one new form: Bold Azure Islands with a strong pump filled the dish with a blue region rimmed with vacuole-like
holes, holding small granules. Some of that region is probably its reaction field. Three pictures from step 5,000 to
30,000 look alike, and every small piece that lasted 2,000 steps broke off in the first 3,500, so no budding was seen.

<p align="center"><img src="research/membrane-prototype.webp" alt="Bold Azure Islands and Azure Lace with the membrane rules off and with a strong inward pump: the first becomes a large body rimmed with dark vacuole-like holes and small bright granules; the second loses most of its network" width="100%"></p>
<p align="center"><img src="research/membrane-vacuoles-close-up.webp" alt="The vacuole-rimmed body at steps 5,000, 15,000 and 30,000, nearly unchanged, and a close-up of its rim of round holes" width="100%"></p>

## What it has taught

- **Check the first frame.** K-461's two-core figure eight was in the specimen from the start, and its picture had been
  saved but not looked at.
- **A check that finds nothing must be shown able to find something that size.** This one is blind to small bodies, so
  its zeros say less than they seemed to.
- **Look-alikes are common.** Walls breaking, bodies touching and parting, and pieces of a cut surviving all passed
  for reproduction at first.
- **Why large bodies hold together is still a guess.** Homing, crowding and needing company may work the same at any
  size, but that has not been tested.

## What is next

- **A finer grid for the division check**, then K-461 from its first step, with particles and reaction field measured
  apart, and the earlier dishes again.
- **A fair FED comparison:** matched cuts, several seeds, and combinations of specimens.
- **A body that loosens as it grows** ([IDEAS](IDEAS.md), B6) is on hold: its evidence did not hold up.
- **Breeding on FED across generations** in Batch, so selection itself can favor whatever divides.
- **Membrane material made by the particles themselves** ([IDEAS](IDEAS.md), further out).
