# ACTION PLANNING

An intent is planned, not triggered. `pick_up_phone` is not one arm animation:
it is a sequence of overlapping beats with one intention.

## Plan shape

```
intent -> beats: [action, start, end, weight]
       -> grips:  [prop, start, end]
       -> marks:  [mark, start, end]
```

Implemented in `godot/3d/STICK MAN/TEST PROJECT/scripts/motion_intelligence.gd`.

## Rules

- One intent = one goal. Do not mix two goals in one plan.
- Beats overlap; they never start and end together.
- The first beat is always the look (eyes before body).
- The last beat is a settle, not a stop.
- Weight is 0.6-1.0. Above 1.0 is only for impact frames.
- A grip window opens after the hand arrives and closes before the arm leaves.
- A mark window covers the time the body must be in place.

## Adding an intent

1. Write the acting beat: want, notice, feel, do.
2. Choose the fewest actions that carry it.
3. Offset their starts by 0.2-0.5 s.
4. Add grips and marks if a prop or a place is involved.
5. Add it to the self-test; every intent must sample at start, middle and end.
