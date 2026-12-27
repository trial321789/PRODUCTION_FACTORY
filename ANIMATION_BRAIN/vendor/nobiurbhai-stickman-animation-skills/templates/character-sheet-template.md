# Character-sheet template (Claude output — frozen once per video)

Design a new cast for every video. Never reuse old characters from another video. Claude outputs this sheet first; every frame copies it. Never redraw the hero per shot.

## Hero

- **Name / role:** _
- **Head:** big, round, white, slightly wider than tall, about half the whole figure.
- **Outline:** thick near-black brown brush, about 6% of head width, heavier at the bottom.
- **Eyes (default):** tall dark ovals. Eye spacing 0.072 from centre, eye radius 0.042 (wide eyes 1.3x), pupil 0.45x eye radius with highlight. **Brows:** thick, arched, high on the forehead, always visible; brow line at eye height − 0.07, brow width 0.03.
- **Mouth (default):** _ — mouth centre at head centre + 0.085 down; smile arc radius 0.045, flat line 0.03 each side, frown arc 0.04, o ellipse 0.02 × 0.026, grin 0.058 wide × 0.042 high.
- **Hats:** bandana (red with white dots), sailor hat, captain hat — sits ON the crown, brows show under the brim.
- **Poses (angle pairs):** idle arms [0.3, −0.1] legs [0.1, −0.04]; handsUp arms [2.5, 0.3] legs [0.2, −0.1]; hips arms [0.9, −2.2] legs [0.14, −0.04]. Limbs: round-capped lines, width 0.028, 2-bone IK — never freehand joints.
- **Anchor points:** mouth, hands and feet as functions of position/size/rotation — props attach to anchors, never to hard-coded coordinates.
- **Character design is exactly the items listed above — nothing else.
- **Faces (16, all specified):** neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock, nervous, think, laugh, wink — eyes + brows + mouth for each.
- **Body:** pear-shaped pill body. **Body colour:** _ **Accent colour:** _
- **Limbs:** chunky limbs, small dark hands, small dark foot ovals.
- **Hat:** _ (sits ON the crown, brows show under the brim).
- **Arm poses:** hang, hip, wave, up, point, hold, holdUp, staff, chin, mouth, cross, thumb.
- **Walk cycle:** 2 poses + bob (left leg forward / right leg back, then reverse), 6–8 frames per step. **Run cycle:** 4–5 frames per step, body leaning forward.
- **Hand poses needed:** point, hold, pour, smash, count, wrap, slap, lift (only the ones this story needs, drawn big and clear).

## Antagonist

Same fields as the hero, different hat/colour.

## Crowd variants

Same head + torso + limbs, smaller, varied flat colours. No individual faces past the front rank.

## Size check (on the sheet, before any frame)

- Build beat: hero 35–65% of frame height. Close-up: 60–70%. Face at most ~60% of frame width.
- Under 25% in a build beat = REJECT. Over 80% in a build beat = REJECT.
