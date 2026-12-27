# sceneagent

Agent skills for building polished, explorable, stylized Three.js scenes from a
one-line prompt — with the quality machinery that makes the output trustworthy:
machine-checked gates, a screenshot-driven repair loop, and an independent
review protocol.

Single-vignette runs, two different builder models, independently scored
against a 0.78 acceptance bar (prior baselines: 0.58–0.69): *"Create a medieval
mountain village scene for a 3D game"* reached **0.777**, and *"Create a Tokyo
scene"* reached **0.801 — a clear pass**. A second pipeline decomposes briefs
too large for one agent's context into a city plan, a shared kit and parallel
district builds: the current run is **Thistledown**, a 36-building fantasy
village across six districts from roughly a paragraph of brief each, scored
**0.775 — the same as the four-district town before it**, at 50 % more
districts and 44 % more buildings.

## What one prompt produces

Every frame below is agent output from a one-line prompt or a district
paragraph — no human edits, no external assets, everything procedural.

![Thistledown over the green: rooftops, the great oak and the wizard tower](docs/images/thistledown-green.jpg)

| | |
|---|---|
| ![Under the lantern strings on the green, the tower beyond](docs/images/thistledown-street.jpg) | ![Arrival: the gated vista from the road, the temple closing it](docs/images/thistledown-arrival.jpg) |
| ![Inside the Gilded Pestle, looking out the open door at the cauldron](docs/images/thistledown-interior.jpg) | ![The inn's lit doorway from the green at dusk](docs/images/thistledown-dusk-door.jpg) |

The two interior frames are the same world as the two above them: you open the
door and walk in — one coordinate space, one height query, one collider list.

![Yoimachi Yokocho: a dead-end Tokyo drinking alley at dusk](docs/images/tokyo-arrival.jpg)

| | |
|---|---|
| ![The lit closing look-back down the alley](docs/images/tokyo-lookback.jpg) | ![Medieval village context: a terraced hamlet climbing to its chapel](docs/images/context.jpg) |
| ![The lane: stepped street to the campanile](docs/images/lane.jpg) | ![The smithy interaction: pumping the bellows flares the forge](docs/images/detail-flare.jpg) |

Full run histories with scores: [`docs/evidence/thistledown.md`](docs/evidence/thistledown.md),
[`docs/evidence/sallowport.md`](docs/evidence/sallowport.md),
[`docs/evidence/ferrun-hollow.md`](docs/evidence/ferrun-hollow.md) and
[`docs/evidence/yoimachi-yokocho.md`](docs/evidence/yoimachi-yokocho.md).

## City scale

Past ~10 buildings or one narrative zone, one agent runs out of context before
it runs out of brief — one alley consumed a full builder context. The city
pipeline is six stages: **plan → shared kit → terrain → parallel district
builds → seam-gated integration → independent review**, with everything
mechanical behind an exit code.

- **Gates.** `validate-city-plan.mjs` (envelopes disjoint, sockets paired,
  terrain crossing every socket, vistas owned), `check-city.mjs` (anchors,
  seams, a city-wide flood fill over every district's waypoints, budgets,
  sight corridors, landmark contracts, sight-line termini), plus the
  vignette-scale spatial and camera audits.
- **A vista is gated on legibility, not visibility** — the median luma step
  across the part of the subject's outline standing against open sky, measured
  from real pixels — and every vista camera names one owner district. Vista
  quality was the only axis that got *worse* as this pipeline scaled, and
  ownership is why: a camera composed against four parcels is looking across
  six.
- **Enterable buildings.** A few doors open onto real rooms in the same world;
  the flood fill walks in through the doorway and the spatial audit seats the
  furniture on the interior floor. Three rooms in a town of forty — an
  interior costs 30–60 meshes and a room nobody had a reason to enter is a room
  nobody remembers.

Read [`references/city-scale.md`](skills/build-stylized-threejs-scene/references/city-scale.md)
for the contract and the traps, and [`docs/evidence/thistledown.md`](docs/evidence/thistledown.md)
for the measurements.

## What's inside

```
skills/
  build-stylized-threejs-scene/   the main skill: compact staged workflow
    SKILL.md                      the operating loop (read this first)
    references/                   craft references, read on demand
    scripts/                      contract validator, review scorer, stage state
    assets/vignette-starter/      the template every new scene copies
  scene-quality-loop/             the polish protocol: assemblies, spatial
                                  contracts, machine-validated review gates
docs/evidence/                    the measured results behind the design
.claude/skills/                   adapters so Claude Code discovers the skills
```

The **vignette-starter** is the heart of it. It ships:

- a **cel/ink/grade renderer** (quantized toon ramps with violet shadow tint,
  depth-second-difference ink outlines, split-tone grade) so scenes read as
  drawn, not as low-poly 3D;
- an **architecture kit** (`gableRoof`, `shedRoof`, `stairs`, `bankWedge`,
  `seatOnGround`) where every roof plane is derived from ridge/eave joints —
  misaligned assemblies are impossible by construction;
- a **camera-legibility gate**: every review camera declares a subject; a
  raycast + frustum + near-plane check blocks frames that don't show it;
- a **spatial audit**: ground-contact rays per prop (float/buried), contact
  sampling along wall runs, unexplained-mass detection, embedded-scatter
  parity tests, ground-hole grid — all headless-runnable with exit codes;
- a dev-only **`__shot` capture endpoint** so agents render and *read* frames
  without browser automation permissions;
- a first-person walker with colliders, review cameras, diagnostics;
- the **city-scale layer** on top of all of it: a plan schema and validator,
  coordinator-owned terrain, neighbour stub massing, seam sockets, the
  whole-city gate, the pixel-measured vista legibility gate, and
  `hollowShell` / `interiors.js` for buildings you can walk into.

## How to use it

**With Claude Code:** clone this repo (or copy `skills/` and `.claude/` into
your project). Ask for a scene: *"create a rainy harbor town at dusk for my
game."* The skill triggers, copies the starter, and runs the loop.

**With Codex or another harness:** point the agent at
`skills/build-stylized-threejs-scene/SKILL.md` and tell it to follow the skill.
Each skill directory also carries an `agents/openai.yaml` interface stanza.

**Manually:** copy `skills/build-stylized-threejs-scene/assets/vignette-starter/`
into a new directory, `npm install && npm run dev`, and build inside it. Run the
gates yourself:

```bash
python3 skills/build-stylized-threejs-scene/scripts/validate_scene_contract.py scene-contract.json
node scripts/check-cameras.mjs     # from the scene directory
node scripts/check-spatial.mjs     # from the scene directory

# city-scale runs add:
node scripts/validate-city-plan.mjs city-plan.json
node scripts/check-legibility.mjs
node scripts/check-city.mjs
```

Requirements: Node 18+, Python 3 for the two validators.

## The design, in one paragraph

The controlled experiments behind this (see `docs/evidence/`) found that the
engineering scaffold transfers through a compact skill, but **composition only
transfers through renders**: no tested first pass ever met the quality bar, and
prose beyond ~300 words bought nothing. So the skill is deliberately short, the
loop is mandatory — capture every contracted camera *plus* orbit/route/roofline
sweeps, read the images, fix the single highest-impact defect, repeat 2–3
times — and everything mechanical is a script with an exit code rather than an
instruction an agent must remember. Builders never score their own work
(self-scores measured ~0.2 high); an independent review against the weighted
rubric in `SKILL.md` decides acceptance.

## Evidence

- `docs/evidence/skill-context-tests.md` — compact skills vs a 5,900-word
  baseline: scaffold transfers, composition doesn't; screenshot feedback is the
  decisive mechanism.
- `docs/evidence/sdk-comparison.md` — a narrow custom SDK over Three.js beat
  Babylon.js on every measured dimension for this use; the verdict behind the
  starter's design.
- `docs/evidence/ferrun-hollow.md` — the full-pipeline live test: one prompt →
  independent scores 0.748 → 0.764 → 0.777 across three review rounds, then two
  free-exploration hardening rounds that became permanent gates.
- `docs/evidence/sallowport.md` — the city-scale shakedown: decomposition
  diluted exactly one thing, composition, and every finding became a contract.
- `docs/evidence/thistledown.md` — city scale proven flat: 0.775 at six
  districts against 0.774 at four, district spread 0.067 → 0.017, and the one
  axis that still gets worse with scale.

## License

MIT — see [LICENSE](LICENSE).
