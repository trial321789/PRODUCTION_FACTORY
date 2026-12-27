# City scale — many districts, many agents, one place

Read this when the brief is bigger than one agent can hold: more than ~10
buildings, more than one narrative zone, or the word "city", "town", or
"world". The vignette workflow does not scale by trying harder — Tokyo (eight
shophouses) consumed one full builder context. A city is built by
decomposition, and everything below exists to make the seams — the place
decomposition fails — machine-checked instead of hoped-for.

The evidence behind this design: three independent experiments (rillford's
staged prefab delegation, the medieval-river-town spatial-contract findings,
and the spatial-contracts reference) converged on typed parcel handoffs; and
the flagship-scale world this pipeline descends from was built exactly this
way — district modules that measure the land, a load-bearing build order, and
a trap table full of the joint-ownership bugs that happen when nobody owns a
seam.

## The pipeline

1. **City brief → `city-plan.json`** (coordinator). One agent turns the user's
   prompt into the plan: districts with envelopes, narrative briefs, sockets,
   anchors, waypoints, budgets, and city-wide vista cameras. Validate with
   `scripts/validate-city-plan.mjs` — it rejects overlapping envelopes,
   unpaired sockets, dependency cycles, and placeholder prose. Revise the plan,
   never patch districts around a bad plan.
2. **Terrain stage** (coordinator, before anything else is built). One
   continuous ground surface over the whole footprint **including the
   surrounds**, with every district's level and both halves of every socket
   crossing already in it. Districts *dress* this ground — pads, kerbs, steps,
   revetments laid on it — and never platform their own rectangle.
   This is the single most valuable rule on the page, and it was learned the
   expensive way: in the first city built this way ground was left to each
   district, and because a district can only build to its own envelope the
   result was floating slabs in every overhead frame, a headland whose rock
   ended in mid-air over the water, a void behind a boundary wall, and blank
   planes at the foot of two seam descents. An independent review named it the
   city's single highest-impact defect and noted that **no district agent could
   have fixed it from inside its parcel.**

3. **Kit stage** (one agent, before any district) — **and it is gated before
   districts start.** Build `src/kit/`: the
   city's building generators, signage tables (via `core/texkit.js`), and
   street-furniture vocabulary. Districts import from the kit only. This is
   what keeps building #37 a seeded variation of an authored type instead of
   an invention — and what keeps fifty buildings from reading as copy-paste:
   variation lives in seeds and parameters, identity lives in the kit.
   The kit agent finishes by running the spatial audit and the camera gate
   over a showcase scene containing one of every generator. Skip this and the
   whole fleet inherits the same defect: in the first city built this way,
   three of four district agents independently hand-patched the same two kit
   bugs (wall-mounted signs the audit read as floating units, and a shared
   prop whose default colour was another district's owned accent). A defect
   in the kit is a defect in every district, so it is the one stage whose
   gate cannot be deferred.
4. **District builds** (parallel agents). Each agent gets: the whole plan (for
   context), its own district entry (its contract), the kit, the finished
   terrain, and **stub massing for its neighbours** — rough blocks at the right
   heights across the boundary. A district that renders against empty space
   composes its interior well and its edges against nothing; that is measurably
   where decomposition loses quality, and it is the one loss that does not
   shrink as you add districts. It authors
   one module via `defineDistrict(...)` and works exactly like a vignette
   build — blockout → compose → art-direct → story — inside its envelope, with
   its own contracted cameras and the standard per-scene gates. The wrapped
   ctx stamps everything it registers with the district id and warns when it
   builds outside its envelope: measure the land, stay in the parcel.
5. **Integration** (coordinator). `composeCity` topo-sorts districts by
   `after`, builds them in order, and asserts every anchor as each district
   lands — the "where one district's platform stops, the next one's must
   start" rule, mechanized. Then `scripts/check-city.mjs` runs the whole gate
   suite: plan validity, anchors, seam checks, the global spatial audit, a
   city-wide flood fill over every district's waypoints, and per-district
   budget checks.
   The gate suite is `validate-city-plan.mjs` (the plan), `check-city.mjs`
   (everything that only means something once the districts stand together),
   `check-spatial.mjs`, `check-cameras.mjs` (a ray reaches each vista's
   subject) and `check-legibility.mjs` (vista ownership on paper; the pixel
   half runs in the page — see **Vista legibility** below).
6. **Review** (independent, never a builder). Per-district scoring first —
   each district is a vignette-sized review, which is proven tractable — then
   the city pass: vista cameras (gated, with subjects), skyline read, seam
   walks. Repair passes are routed to the owning district's agent by the
   coordinator; the reviewer names one highest-impact defect per district per
   round.

## The contracts

**Envelope** — a district's parcel. The wrapped ctx warns on registration
outside it (2 m tolerance for eaves and overhangs). Envelopes may not overlap.

**Socket** — a point on a shared boundary where a route crosses, with an
axis, a clear width, and a ground elevation. Both sides must honor it: ground
continuous across the line (within step height), a corridor of `width` kept
clear of colliders for 3 m into each side, and the flood fill must actually
cross. Sockets are declared in pairs (`mate`) and the plan validator refuses
an unpaired one. A socket is the ONLY sanctioned way for routes to cross a
boundary — a route crossing anywhere else is a seam bug even if it happens to
work.

**Anchor** — a point where a district promises a ground height, asserted the
moment the district finishes building. Use them on every inbound edge you
depend on and every edge you promise to others.

**Boundary feature** — a wall, kerb, railing or revetment standing ON a shared
boundary, declared in `boundary_features` with exactly one `owner` and the
`mate` that must not build there. Sockets are not the only thing on a
boundary, and the first city built this way proved it: two districts each
raised a wall on the same line and composed correctly only by luck (one below
the terrace, one above it). Both building it is a double wall; neither is a
gap; and no gate can tell either from geometry alone — only the plan can.

**Surrounds** — everything inside the city footprint but outside every
envelope: sea, moor, backdrop. It has an owner too. Unowned negative space is
how a town ends in a visible cut, and the district nearest it will build to
the edge of its tolerance trying to hide it.

**Compass and sun** — `city.compass.north_xz` and `city.sun` are the plan's,
and the light rig is derived from them. A palette note promising "low sun from
the south-east" against a rig aimed south-west is a bug that belongs to nobody:
every district art-directs to the light it can see, and the contradiction only
surfaces when someone reads the plan and the rig side by side.

**Owner** — every collider, platform, cut, and scene group a district
registers carries its id. Every gate failure reports the owner. Archaeology
("whose box is this?") was a multi-turn cost in the flagship's history; it is
free now.

**Sight corridor** — a named volume kept clear so the player can see one part
of the town from another, listed in `sight_corridors` with every district it
crosses. It goes into **all** of their briefs verbatim. A cross-district
requirement written into only one district's brief is a requirement that agent
cannot honour: the first city told the *headland* that its lighthouse "must
read from the row", which is a fact about the row's massing.

**Landmark contract** — `landmarks_citywide` entries name the vistas and the
districts a landmark must read from, and `check-city` raycasts them. Before it
had a reader it was decoration.

**Vista owner** — every entry in `vista_cameras` carries an `owner`: exactly
one district id, required by `validate-city-plan.mjs`. That agent composes the
picture and must pass the legibility gate on it.

This is the highest-leverage contract on the page, and it exists because of the
one thing that got *worse* as the pipeline scaled. Across three cities the
district scores rose and converged while the city score fell, and the whole of
the loss was in one axis — the vistas. The mechanism is ownership, not craft: a
vista camera composed against four parcels is looking across six, so there is
more material on every sight line and more chance that whatever screens the
subject belongs to a district that never knew the sight line existed. **Nobody
owns a vista, so nobody composes one.** Give the vista to the district that can
actually change the frame — usually the one the camera stands in, or the one
that owns the surrounds it looks across — which is often *not* the district
that owns the subject. Say which, and why, in the plan.

**Vista legibility** — `check-cameras` asks whether a ray reaches the subject.
That is not the promise. `core/legibility.js` measures whether it READS, in the
page, from actual pixels: one render of the real graded frame, and one ID pass
where the subject's subtree is class 0 and every other mesh carries a colour
encoding its `userData.kind`. From those:

- **silhouette separation vs sky** — median, over the part of the subject's
  outline standing against open sky, of the luma step across that outline.
  **This is the gate.** Floor 40 (display luma). A landmark seen across a town
  is read by its silhouette; it gets no ink (the ink pass fades out by ~80 m),
  so tone carries the shape alone, and haze erases exactly that part of the
  outline.
- **pixel share** — kept only as an absence floor, and stated here because the
  obvious threshold has the sign backwards: on the town this was calibrated
  against, the FAILING vista's subject was 0.37 % of the frame and the working
  one's was 0.20 %. A distant landmark is a note in the skyline, not an area.
- **occlusion and the class histogram** — advisory, and they name the culprit:
  "35 % of the silhouette is behind something; the biggest class in the frame
  is hedgerow-trees at 26 %".
- **the polish A/B** — run it with the atmosphere both ways; haze that costs a
  declared subject contrast is a defect in the polish pass, not the district.

Calibrated between two anchors an independent reviewer judged blind: 24.9 luma
("a hazed cream ghost") against 98.7 ("reads cleanly"). Anything from 25 to 98
fits, and 40 was chosen as roughly the value step an animator paints between
two planes. Re-derive it on a new town rather than inheriting it.

**Sight-line termini — every terminating sight line must land on a subject
somebody composed: a landmark face, a gate, a tree stand, a wall with a
reason. Never a bare seam, an untagged mesh, or fog.** A vista's far end, a
street that dead-ends, a corridor's terminus — all of them. This is the same
ownership failure as the vista one, one scale down: a lane, a socket or an arch
is composed by the district that owns the NEAR end, and whatever sits at the
far end was placed by a different agent for a different reason. Measured, it is
the reason composition is the only district category that did not improve with
scale; the worst seam in a whole town was "no path, no destination, nothing to
look at", geometrically flawless with every gate green.

`check-city.mjs` prints the checkable half — from every socket, at 1.7 m eye,
a five-ray fan along the crossing axis into each side — and **warns, never
fails**: a deliberate wall of one thing is a composition and no gate can tell
it from a lazy one. Read the list; the fix is editorial. Note the two cases
worth different answers: a ray that runs off the edge of the town is the
SURROUNDS owner's terminus, and a view that closes within about six metres is
a wall in the face rather than a terminus.

## Rules that keep quality flat across fifty buildings

- **Composition is the thing decomposition breaks, so buy it back explicitly.**
  Measured: districts built in isolation held sense of place (0.76-0.82),
  maintainability (0.80-0.86) and performance at or above what a single agent
  spending its whole context on one scene achieved — and lost ~0.07 overall,
  all of it in composition, identically in every district. Terrain-first,
  neighbour stubs, sight corridors and a per-socket frame shot *from the
  neighbour's side* are the four mechanisms that buy it back; none of them is
  expensive and none of them is optional.
- **Every district contributes at least one interaction.** The first city
  shipped none at all — no brief asked, so the runtime's whole interaction
  system was dead code in a finished town.
- **Intent density is the budget that matters.** Each district brief must
  answer: who lives here, what were they doing ten minutes ago, what is
  written on things. A district agent that cannot answer from its brief asks
  the coordinator; it does not invent a contradiction of its neighbor.
- **The kit is append-only during district builds.** A district needing a new
  generator requests it; the kit agent adds it. Two districts inventing their
  own bakery generator is how a city stops being one place.
- **Boundary features belong to exactly one district.** A road on a boundary
  is owned by the district listed in its socket's declaring entry; the mate
  district butts to it. Both building it means z-fighting; neither means a
  gap. The plan says who owns every socket.
- **City landmarks are contracts too.** Anything in `landmarks_citywide` must
  be visible from the vista cameras that name it as subject — the vista gate
  enforces the skyline the plan promised.
- **Size a texture by the face it lands on, not by a cache default.** The kit
  is one constant away from the most-seen defect in a town. Measured: the
  fourteen most-used materials were all 256×256 or 128×128, which is generous
  on a 2 m prop (128 px/m) and **21 px/m on a 12 m thatch roof** — a flat card
  with a smear on it, and it was what the gate arch framed, what terminated the
  main road and what sat under the great oak. `core/texkit.js` now carries
  `TEXELS_PER_M` (48), `texelsFor(metres, {repeat})` and `surfaceTex(key,
  metres, draw, opts)`; a surface generator states the metres it covers and
  the canvas sizes itself, power-of-two, clamped to [128, 1024]. Three things
  make it cheap and one of them is the point:
  - the generators are gradients, arcs and strokes, i.e. resolution-independent
    art, so `make`'s `unit` scales the context and a map authored at 256 emits
    the identical picture at 1024 with **no edit to the drawing code**;
  - a POOLED map is sized for the largest face in its pool and tiles by
    `repeat` on the smaller ones;
  - **measure the faces, do not remember them** — traverse the built scene,
    group meshes by `material.map`, take the largest face dimension per map,
    and write the table into the kit's surface file. Two of the numbers that
    comes back are traps: a merged pool's bounding box is the whole assembly
    rather than one face (a strung lantern run measured 18.9 m), and a pool
    dominated by one big paving field would take the canvas to 2304 px for a
    map whose smallest feature is a metre across. Both are reasons to state
    the sizing face explicitly rather than take the max.
- **A per-face sign written by hand is wrong on the faces nobody renders.**
  Any helper that dresses the four faces of a mass — windows, doors, a timber
  frame, a niche, a sign — maps a canonical +Z-facing point onto a face, and
  the one number that decides which SIDE of the wall it lands on is the
  outward normal. Written per case it is a coin toss, and it renders perfectly
  either way: the dressing is simply somewhere else. Two of three kits built
  by this skill had it, in the identical helper, and it survived every gate
  and every review frame in both, for the same reason — **a town's back and
  west elevations are what nobody photographs**, so a frame that is missing on
  one face and doubled on the other looks like art direction. It surfaced only
  when a wall stopped being a solid box: the first enterable interior put the
  back elevation's whole frame in the doorway. In the worse of the two the
  caller "compensated" with `-bodyZ + bodyD/2` — the same magnitude, the wrong
  sign — and drew the inn's back frame 1.45 m in front of its own front wall,
  where it read as the frontage's half-timbering.
  - **Derive it.** One `facePlane(face, half, centre)` owning a
    `{ 'z+': +1, 'z-': -1, 'x+': +1, 'x-': -1 }` table, `half` a positive
    half-extent that throws if it is negative, and the mapping written as one
    rigid transform (`anchor + R_y(yaw)·p`) rather than four cases. Then `pz`
    is outward on every face and a caller cannot express the mistake.
  - **Probe vertices-proud-of-plane per elevation**, for every building type,
    on a PLUMB instance (a deliberate lean moves a wall top further than the
    dressing stands proud, which drowns the signal). Expect a non-zero and
    roughly equal count on all four. Zero on one and double on its opposite is
    the bug, and it is the only thing that states it in one line: 360/12/372/36
    became 180/192/204/204. Thirty lines of Node, no browser, no renderer.
  - **Then look at the faces it fixes**, because they have never been rendered:
    the props that were placed against those blank walls were placed against a
    blank wall.
- **Budget meshes, not triangles.** Measured on a real city: districts finished
  at 218/220 meshes while using 24k of a 150k triangle allowance. Meshes bind
  first because the kit pools per material, so a budget set by triangle count
  silently starves a district of dressing. A district that has to furnish a
  street wants ~400 meshes.
- **A vista's aim and its subject must agree.** A camera whose `target` points
  one way while its named `subject` sits another is a contract that cannot be
  honoured: the district agent keeps the corridor clear along the published
  aim, and the gate then fails on the subject. Derive the target from the
  subject, and treat a subject sitting near the frame edge as a warning that
  the camera is not really aimed at the thing it exists to show.
- **Budgets are per district and enforced at integration.** Merged/pooled
  geometry per material inside each district; the composed city must stay
  inside per-camera draw budgets at the vistas.

## Briefing a district agent

Give it: the full `city-plan.json`, its district id, the kit's README, and
this instruction: "You own district `<id>`. Build it as a vignette inside your
envelope: your contract's brief is your promise; your sockets and anchors are
non-negotiable; import all generators from the kit; run the standard gates
plus `check-city.mjs --district <id>` before you finish; your evidence set is
the standard contracted-cameras-plus-sweeps, framed inside your envelope. Do
not touch another district's files or ground."

Then, to whichever agents own a vista camera, add: "You also own the vista
`<name>`. Its subject is `<object>` and it probably is not yours. Compose that
frame: it must pass the legibility gate — the subject's silhouette separating
from the sky by at least 40 luma — with the polish layer ON, and every
terminating sight line in it must land on something somebody composed. You may
ask the coordinator to move a screening element that belongs to another
district; nobody else is going to notice it."

## Enterable buildings

A few buildings in a town can be walked into. **Seamless, single world:** the
door swings, you step through, and the room was always there — no cell load, no
fade, no teleport, no second scene. That is not a preference. Every gate in this
pipeline works because there is ONE coordinate space, one `groundAt` and one
collider list: the flood fill walks in through the doorway, the spatial audit
seats the furniture on the interior floor, the camera gate composes the room. A
loaded interior is a second world and not one of them can see into it.

`src/core/interior.js` (runtime), `builders.js`'s `hollowShell` /
`enterableColliders` (construction) and `src/interiors.js` (the dressing
vocabulary) are the three pieces; `city-plan.json`'s `districts[].enterable[]`
is the contract and `check-city.mjs` is the gate.

**When to make a building enterable.** Not "because it has a door" — an
interior costs 30–60 meshes and a room nobody had a reason to enter is a room
nobody remembers. There are three reasons that pay:
- **a story anchor** — the place the district's brief is about, seen from the
  inside;
- **an interaction that belongs indoors** — the one thing a player can do here
  happens at a counter, a hearth, a workbench;
- **a glimpse-through composition** — warm light in a doorway is the strongest
  single draw a street elevation has, and it only works if the room behind it is
  real. One or two per district. A town where every door opens is a town with no
  interiors worth finding.

**The plan decides which.** A district agent does not get to make a building
enterable on its own, because all three of the things an interior owes — a route
the fill can find, a camera that composes the room, a mesh budget — are
contracts. `enterable[]` carries the building name, the door (`at` + `face`), an
`interior_waypoint` the flood fill must reach THROUGH the doorway, an
`interior_camera` with its own subject, and `min_props` (default 6).

### The traps, in the order they bite

- **A building's single footprint collider seals its own doorway.** One box over
  the plan is right for a solid mass and fatal for a shell: the room is tiled,
  dressed, platformed and lit, the frame from the street shows an open door, and
  the ONLY thing that ever says otherwise is a flood fill that cannot get in.
  `enterableColliders()` derives one collider per wall segment from the same
  `door`/`windows` parameters the geometry is cut from, so the two cannot
  disagree. Verified negatively: adding one footprint collider to the proof
  scene turned three PASSes into three FAILs (doorway centre inside a collider,
  waypoint unreachable, interior camera inside a collider) and changed nothing
  in any rendered frame.
- **A doorway's width is arithmetic.** Every collider is inflated by the
  player's 0.34 m radius on BOTH sides, so a 0.9 m door leaves 0.22 m of
  walkable ground — and the route fill strides 0.35 m, so it cannot even land a
  sample in that band. **1.4 m of clear opening is the working minimum** (0.72 m
  walkable, two grid points); `hollowShell` warns below it and throws below
  1.1 m. Same family as `pier`'s gate-width note.
- **You cannot carve a recess into a box, and a wall drawn as a plane has no
  inside.** `cel()` is single-sided. Every wall in a shell is a BOX, so its
  inward face exists by construction and the reveal round every opening is real
  depth rather than a painted line. This is the same rule as the vehicles'
  windscreens and the 格子 screens: depth is built outward.
- **Dark by shadow, lifted by practicals.** A room under a roof gets no direct
  sun, so every surface in it sits on the cel ramp's bottom band with the violet
  tint on it. Two consequences: interior materials must be HIGH-VALUE (a "dark
  oak" renders within a few per cent of the ink colour), and choosing a lighter
  colour is not enough on its own — the fire's own masonry needed a low warm
  `emissive` before it stopped reading as a cold blue-grey machine. What lifts
  the room is polish mechanism 6: a banded body, a small warm emissive glass,
  and a light-pool decal on the floor. Note also that the rig's fill and
  hemisphere do NOT cast shadows, so an interior face turned toward the fill can
  come out brighter than the sunlit wall outside — that is what keeps a room
  legible rather than black, and it is why the ceiling is not a black plane.
- **Culling is a runtime optimisation; a gate is not the runtime.** The dressing
  is hidden past ~25 m from the door. `visible` is inherited, so a culled group
  takes its whole subtree out of the spatial audit's down-cast index and out of
  `check-city`'s terminus filter — measured, a crate standing on a barrel inside
  a culled room reports as FLOATING 0.82 m in open air. `withInteriorsVisible`
  forces them on for the length of a check and restores after;
  `spatialcheck.checkSpatial` and `camcheck.checkCamera` call it themselves, so
  a script that goes through either one inherits it.
- **Cull the DRESSING, never the shell.** The walls, floor and ceiling are the
  building as seen from the street, and a doorway is a hole: cull them and the
  hole is a window onto the sky. Measured on the proof scene, the dressing alone
  is 30 meshes / 1 510 triangles and 55 of the 88 draw calls in the street frame
  — which is the whole point of culling it and the whole reason the shell must
  stay.
- **A shell must NOT carry `userData.prop`.** Its bounding box contains every
  prop in the room, so the audit's OVERLAP test flags all of them. A shell is
  support geometry, like terrain and boundary walls; its furniture is what gets
  tagged.
- **The seam grid only ever sees the roof.** It casts down from y = 30, so over
  a building the first surface is the roof — well above the claimed walkable
  height, and a room with no floor at all passes silently. `hollowShell`
  registers `ctx.interiorFloors`, and a sample inside a registered room drops
  its ray from just under that room's ceiling instead.
- **A door leaf carries no collider.** It is slim frangible furniture standing
  in the one part of a building that must stay walkable; the doorway gap IS the
  route, and a collider on the leaf seals it exactly when the door is open. And
  the leaf is a group AT THE HINGE with the mesh offset inside it — never a mesh
  spun about its own centre, which puts the hinge in the middle of the opening.

### Budget and cost

Roughly 30–60 meshes for a dressed room, plus ~10 for the shell. On the proof
scene: shell 5 meshes, dressing 30 meshes / 1 510 triangles, the street frame 88
draw calls with the room visible and 33 with it culled. Count it against the
district's mesh budget like anything else — `budgets.max_meshes` is the binding
constraint, not triangles.
