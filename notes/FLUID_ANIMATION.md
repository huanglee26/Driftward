# Fluid animation starter (lessons from Wake Me There, Dec 2026)

Add this to a new game project's context, together with bug-prevention-prompt.md. Numbers are the ones that felt right on a phone; tune them by feel.

## 1. One loop, real time
- Run everything from one requestAnimationFrame loop. Measure dt each frame in seconds and clamp it (at most 0.05 s), so a hitch never teleports anything.
- Smooth with exponential decay, never a fixed step per frame: value += (target − value) × (1 − e^(−rate × dt)). The result is the same at 30 and 60 fps. Test both.
- Keep visuals separate from game rules: animation never changes damage, timing or who gets hit. Rules run on their own clock; animation reads it.
- Pause the loop when the page is hidden, and honour "reduce motion" (keep the movement, drop the bobbing and shaking).

## 2. Movement that feels weighted
- Virtual stick: a round dead zone of about 12% of the radius, rescaled so motion starts from zero at its edge, then a soft curve (power 1.35), so a small push walks slowly and a resting thumb never creeps.
- Ease speed toward the stick: accelerate at about 16/s (95% of full speed in 0.2 s) and stop a bit faster, at about 26/s (rest in 0.15 s). Turns blend on their own.
- After release, glide to a stop before telling the server where you ended up.
- Collision: test x and y separately so the character slides along walls. At a corner edge, try nudging up to a third of a tile sideways so it slips around instead of stopping dead.
- Camera: lead a little in the walking direction (about 0.9 tiles at full speed) and ease toward it at about 7/s; it settles by itself when the player stops.

## 3. Character animation layers
- Base: the walking sprite (4 directions, 3 frames). Action frames play over it and hand back when they end.
- No drawn frames for a move? Build poses in code from the sprite itself: cut it into head, body and legs, and offset the parts per step (lean, crouch, lunge). Every character then gets the move without new art.
- Idle: after about 300 ms standing still, play idle frames, or a 2 px breathing bob (1.7 s cycle). Moving or acting stops it at once.
- Roll (dodge): tuck (squash to about 72%), four quarter turns in the direction of travel, unroll, in about 340 ms. Rotate pixel art only in 90° steps so it stays crisp. Add a dust puff at the start and the landing.
- Attacks follow the classic beats: anticipation (a short wind-up), the strike, follow-through. Add squash and stretch, a hit-stop of 70–110 ms on strong blows, a small knockback and a flinch on the target, and a weapon trail.
- Hurt, knocked out, victory: short, readable and never skipped by the next action.

## 4. Spellcasting in four beats
1. Gather: a turning magic circle under the caster (an ellipse, about 0.4 of its width tall) and motes drawn into the hand (about 250 ms).
2. Release: a flare at the hand and a small recoil.
3. Travel: a glowing bolt with a sparkling trail along its path.
4. Impact: a burst on the target; for skills, a sigil and a column of light on each target, timed with the hits.
Colour everything by element (fire orange, ice pale blue, thunder yellow, dark violet; no element: soft violet).

## 5. Pixel art that stays crisp
- Scale by whole numbers only (2x, 3x, 4x) with image-rendering: pixelated, and keep one art-pixel size for everything on screen together (heroes and monsters).
- Generated art: give the model a template sheet (a flat magenta background, one box per sprite, a foot line) and a style reference, then cut the boxes, snap to the grid, remove the magenta and the guide line, and line up the feet. Check every sprite is the right one.
- Images load when first needed; a canvas redraws itself when its picture arrives, so nothing stays blank.

## 6. How to build and test it
- New behaviour goes in new files that wrap existing functions (name = function () { ... old ... }). Give every new global name your own prefix and run a name-clash check in the build.
- Test in a headless browser: capture frames inside the page (draw the canvas to an image every 40–50 ms) to see a roll or a cast frame by frame; measure frames to full speed and to rest; screenshot both phone sizes.
- Send a test build to a real phone before publishing; feel is judged on the device.
