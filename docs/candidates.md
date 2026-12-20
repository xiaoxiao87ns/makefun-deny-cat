# Concept notes

Bounty: "Deny Everything: The Cat on the Keyboard" ($2) — one frame, cat caught
on the keyboard, innocent denying expression, paw on keys, gibberish on screen.

Chosen concept: huge close-up orange tabby filling the center, sitting on a big
foreground keyboard with readable keycaps. One paw planted flat pressing the
highlighted `f` key; the other raised palm-out in a "wasn't me / stop" gesture
(the twist, toe beans visible). Wide eyes glancing sideways away from the
viewer, raised brows, ears slightly back, tight flat mouth, guilty sweat drop.
Glowing monitor behind with dominant gibberish (`asdfghjkl;;;;`, `qqqqwwww!!!!`)
plus one small typed denial: "it was the keyboard". Dark teal room, warm orange
cat as the high-saturation focus, cyan screen-glow rim light. No multi-panel,
no caption block; face + keyboard + screen read at 200px thumbnail.

Rejected: cat merely near a laptop (no caught-in-act tension); speech-bubble
denial (caption-like, weaker at thumbnail); realistic rendering (procedural
flat shapes read faster and keep the PNG small).

Implementation: procedural SDF shapes + 3x5 bitmap font, zlib PNG, Node stdlib
only. Output dir is `MAKEFUN_OUTPUT_DIR || cwd/output`, never script-dir.
