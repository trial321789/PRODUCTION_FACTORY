# CONTACT SOLVING

A contact is a constraint, not a position guess. If the foot is on the floor,
the leg solves for the floor - the floor does not move to the foot.

## Legs

`godot/3d/STICK MAN/TEST PROJECT/scripts/leg_ik.gd`:

- Two-bone planar solve (thigh 0.48, shin 0.52 effective).
- Input: hip height, foot height, foot forward offset.
- Output: thigh angle, knee bend, and a level sole.
- Reach is clamped: an impossible target straightens the leg instead of
  breaking the knee.

## Hands and props

- A gripped prop follows the hand's global transform, not a baked offset.
- The prop returns to its home transform when the grip window closes.
- The hand is the contact owner; the prop is never animated separately while held.

## Rules

- Solve after the body has moved this frame, never before.
- One owner per contact.
- If a contact cannot be reached, lower the body or move the mark - do not
  stretch the limb.
- Test the round trip: solve a target, rebuild the position, compare.
