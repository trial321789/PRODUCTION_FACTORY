# ANIMATION ROLES

Five roles. The main agent coordinates them; the user approves the result.

## animation-director

Owns acting and emotion. Turns a request into a motion specification:
intention, beats, key poses, expression, timing, secondary motion.
Does not write production code.

## motion-engineer

Owns implementation. Translates an approved spec into Godot (GDScript)
or browser (Canvas / Three.js) systems: rigs, controllers, curves, springs,
transitions. One focused feature at a time.

## visual-artist

Owns visual quality and consistency: character design, proportions,
palette, materials, environments, 2D layers, 3D meshes. Does not implement
animation systems.

## cinematographer

Owns camera, composition, lighting and transitions. Every camera move needs
a storytelling reason. Composes for 9:16.

## animation-critic

Owns independent review. Read-only. Inspects the rendered preview, reports
defects with frame/time evidence, scores the result, and never approves
because the code compiled.

## Workflow

```
director -> spec -> engineer -> render -> critic -> user approval -> next
                ^                              |
                +----------- corrections -----+
```
