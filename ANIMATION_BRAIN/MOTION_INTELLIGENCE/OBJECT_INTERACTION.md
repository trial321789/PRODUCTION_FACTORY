# OBJECT INTERACTION

A prop is a partner, not scenery. If a character uses it, the prop must know.

## Ownership

| Time | Owner |
|---|---|
| Before the grip | Stage (prop sits in the world) |
| During the grip | Hand (prop follows the hand) |
| After release | Stage (prop returns home) |

Implemented in `main.gd` -> `_update_contacts()` and `stage.gd` -> `get_prop()`.

## Marks

A mark is where the body stands to use a prop:
`chair_seat`, `desk_front`. Blocking moves the body to the mark; the prop stays put.

## Rules

- Grip opens only after the hand has arrived.
- Grip closes before the arm starts to leave.
- Never animate the prop and the hand toward each other at the same time.
- A prop that is looked at but not touched gets a camera shot, not a grip.
- Add a prop root before adding it to an intent.

## Checklist

- Does the hand touch the prop, or does the prop teleport to the hand?
- Does the prop come back to exactly where it was?
- Is the body at a believable distance from the prop?
