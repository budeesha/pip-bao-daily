# Pip and Bao, drawn in code

`scripts/characters.py` draws every host frame with Cairo. There are no clip files and nothing is AI-generated.
`render.py` calls `characters.draw(host, kind, t, T, m)` for each frame of a host shot.

## The look (soft plush)
- Every body part is filled through `plush()`: base colour, a soft highlight from the upper left, darker edges, and a
  dashed seam line on the big parts.
- Glossy button eyes (`button_eye`), a fabric eyelid for blinks and sleepiness, and a curved seam when they're closed.
- Fabric fuzz: a fixed noise texture multiplied into the character layer, then a light blur for soft edges.
- A soft shadow on the wall behind the host, warm string lights, a lamp glow, a shelf, a wooden desk and a boom mic.

| | Pip | Bao |
|---|---|---|
| Body | navy penguin, cream face and belly, orange beak, pink cheeks, head tuft | cream panda, black ears, eye patches and arms |
| Outfit | yellow headphones, red knitted scarf | red headphones, teal striped shirt, coffee mug |
| Studio | purple wall, lamp on the left | blue wall, lamp on the right |
| Default mood | eyes wide open, bouncy | eyelids half closed (sleepy) |

## Poses (`"clip"` in episode.json)
`talk` (default), `listen` (slow nod, looks aside), `react` (bounce, flippers or arms up), `surprised` (jump, wide
eyes, open mouth), `wave` (right flipper or arm waves; Bao puts the mug down), `yawn` (big mouth, eyes shut, stretch),
`sip` (Bao only: the mug goes to his mouth; while he is talking it only rises to his chest so the mouth stays visible).
All poses also blink every few seconds and breathe. While a host speaks, the mouth follows the voice volume and the
head bobs.

## Changing things
- Colours: the constants above `draw_pip` and `draw_bao` (`NAVY`, `SCARF`, `SHIRT`, `PHONES_B` …).
- Size and position: `CX`, `CY`, `SCALE`. Keep the face below the fact card (y ≈ 180-470) and clear of the
  caption band (y 1450-1650).
- A new pose: add a branch in `pose()`, then add the kind to `KINDS` in `render.py`.
- Always preview with `python3 scripts/characters.py poses.jpg` (all poses for both hosts) before rendering.
