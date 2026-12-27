# The polish pass — what separates a green scene from a beautiful one

Run this AFTER every gate is green. It exists because of a measured result:
a city can pass every mechanical gate — seams, routes, spatial audit, camera
legibility, budgets — and still read as a coloured blockout next to the
reference. The gap was decomposed into six mechanisms and A/B-tested on
frozen cameras (Vaudonne, 2026-08); every one earned its keep, and the whole
layer cost +122 draw calls (~5%) at the heaviest camera. In priority order:

1. **Surface micro-texture** — the single biggest step. Multiply maps on the
   POOLED materials (`src/core/surface.js`): 2–3 % value mottle at the
   half-metre scale on render/limewash, joint hairlines on stone, plank grain
   on doors and shutters, faint stain streaks under sills and copings. Rules
   that matter: low-frequency and low-contrast (readable as painted — the art
   direction rules out photographic noise); tileable (draw every feature at
   its position AND the eight wrap offsets); attach at the material-pool
   level so every building inherits at zero extra draw calls. A wall that is
   one flat value is a colouring book; a wall with 3 % of mottle is a
   painting. This is where "not as detailed as the reference" mostly lives.

2. **The sky band.** The top third of most street-level frames is sky, and an
   empty gradient there is dead canvas. The reference fills it with lantern
   strings, wires, clouds, a bird. Give every scene: a handful of soft cel
   cloud billboards (depthWrite false, no shadows, no colliders), and an
   OVERHEAD LAYER native to the place — wires on poles, bunting, banners,
   washing lines — strung with real sag between real anchors. Tiny birds
   need their silhouette features (wedge tail, beak) or they read as dots.

3. **A drifting particle native to the place** — the reference's falling
   blossom. Autumn leaves, snow, ash, gulls' feathers, sparks: ONE instanced
   mesh, 300–500 quads at ~0.12–0.16 m, recycled at ground. Make it UNLIT
   flat colour: a lit quad tumbling in the air spends half its life with its
   normal away from the sun, lands on the cel ramp's bottom band, and
   becomes a black speck against the sky — the crow trap at particle scale.
   depthWrite false so the ink pass does not outline each quad into speckle.

4. **Ground breakup.** Any walkable surface filling >25 % of a frame in one
   tone: wear bands where feet actually pass (doors, corners, crossings),
   ruts along working lines, a drain with gullies, wet edges near water,
   drifted debris at wall feet. 20–40 mm proud decals and tone patches —
   never platforms. Subtle at eye level; decisive from any raised camera.

5. **Accent discipline at surface scale.** An accent spent as a full-height
   door leaf or a whole wall is not an accent, it is a plane. Break it: the
   door becomes planked leaves with the accent surviving in the panels; the
   wall becomes pale with an accent fascia band. Repeated props (barrels,
   crates, boats) get 2–3 aged tones across the population or ranks read as
   copy-paste.

6. **Practicals that travel.** A lit lamp is three things or it is a flat
   orange quad: a banded body, warm emissive glass (small — the lit part is
   the loud part), and a soft light-pool decal on the ground beneath it.
   Fires get wider, redder ember pools. Lit windows get a warm interior card
   BEHIND the glass, not a yellow rectangle on it. Find lit things by
   traversing the built scene for the lit material — measured, not from a
   remembered list.

Method note: implement each behind a toggle, capture the same 2–3 frozen
cameras off/on, READ both frames, and keep only what visibly helps. The
toggle also gives reviewers `?polish=off` — the honest blockout underneath.

**Aerial perspective must be A/B'd against the VISTA cameras' subjects, not
against ground frames — it is the one mechanism that can make a picture
worse.** On a 96 m town tuned entirely on street-level frames, the haze put
58 % of fog on the arrival vista's declared subject and left its silhouette
separating from the sky behind it by 24.9 luma, i.e. a cream ghost; an
independent reviewer found that turning polish OFF read the subject BETTER,
and every gate was green. Nothing on a street is a hundred metres away, so
the ground frames could not see it. Run `checkAllVistas({ polish })` from
`core/legibility.js` with the layer both ways and treat any loss of a
declared subject's contrast as a defect in the polish pass: **a vista is a
promise and the polish layer is discretionary.** Check the camera's own far
plane at the same time — the same town had its subject at 110.2 m against a
far plane of 110, and `fogRange` clamps itself against that plane, so one
stale constant produced both halves of the failure.
