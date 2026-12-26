# Character sprites in the Wake Me There look

Written by the Wake Me There chat on 27 Dec 2026, at the owner's request ("I want the character and recruit sprites in
Driftward to look like the sprites in Wake Me There. Write code on how you generate the new characters").
**The task "New character sprites" in `notes/TASKS.md` is claimed by the Vibecoding chat.** This folder is a reference
for that task, not a change to the game: nothing in `game/` uses it yet. Take what helps, and wire it in your own way.

Everything here is drawn from code. Wake Me There's heroes come from a licence-restricted pack (`srw.png`) that must
never come to this public repo, not even as a crop, a recolour or a traced copy. `gen.py` only copies the *style*
(sizes, proportions, how eyes, hair, shading and outlines are drawn), described below in words, so the art is new.

```
python3 notes/char_sprites/gen.py                  # looks.json -> chars.png and preview.png in this folder
python3 notes/char_sprites/gen.py my.json out/     # another list, another folder
```

`chars.png` holds the 29 characters of `looks.json` (the hero, a heroine and the 27 recruits of `FOLK_ROWS`), then the
hero in each of the 20 class outfits (`hero-W` ... `hero-BA`, from `classes` in `looks.json`): 49 in all.

## The sheet

Each character is a 48 x 80 cell, eight cells to a sheet row, character *k* at `((k % 8) * 48, floor(k / 8) * 80)`.
Inside a cell: three 16 x 20 frames across (step, stand, step), four rows down (down, left, right, up). So frame *f*
of direction *r* is at `(f * 16, r * 20)` in the cell. It is the same layout as Wake Me There's `art/srw.png` and
`art/npc.png`, so its draw code (walk cycle `[0, 1, 2, 1]`, about 8 frames a second while moving; the stand frame
when still) works unchanged. Draw at whole-number scale with smoothing off, feet on the ground point, a shadow under.

## The look, part by part

- **Frame and body plan.** 16 x 20, chibi: the head is half the height. Head rows 2-11, columns 2-13 (an ellipse);
  torso rows 12-15; legs rows 16-18; row 19 and the frame edge are left for the outline.
- **Outline.** One pixel, drawn *outside* every shape (the silhouette grows by one), tinted by what it borders: dark
  hair line round hair, dark cloth line round cloth, meeting Driftward's ink `#2b1f3d`. Never plain black. (`Frame.image`)
- **Colours in tones.** Each colour gives four tones (`tones()`): light (+12% value, less saturated), base, shade
  (-17% value, a little toward purple, as Driftward's palette does) and dark (for the outline). Hair uses all four;
  cloth, skin and boots use light, base and shade.
- **Hair.** Big and shaded: a cap over the top of the head, sides down to a length, and a fringe over the brow. The
  sheen is a band on rows 3-4 on the lit side, the shade on the lower rows and the right side. Styles (`hair`): short,
  bob, medium, long, spiky, twin (tails), pony (tail), bun, shaggy, bald. Fringes (`fringe`): straight, spiky, part,
  swept, open. A full hat tucks spikes and buns away.
- **Eyes.** Large, 2 x 3 each, at columns 4-5 and 10-11, rows 7-9: a dark lash row on top, then a white glint and the
  iris, then the iris and its lighter tone. A blush pixel under each eye and a one-pixel mouth. In side views one eye,
  a blush and a nose tip past the cheek. Eye colour is `eyes`.
- **Clothes** (`outfit`): tunic, vest, coat, suit (white shirt front), armor (plates and shoulder pads), robe and dress
  (down to the ankles; a dress flares and is checked at the hem), rags (patched). `cloth`, `trim` (the front of coats
  and vests), `sleeve`, `pants`, `boots`, `belt` (on or off) with `beltc` and a gold buckle, `collar`.
- **Walking.** The stand frame has both feet down; each step frame lifts one foot a pixel and swings the opposite arm
  up one. Side views move the legs apart and back together. Left is the right view mirrored.
- **From behind (up).** No face; hair over the back of the head (long hair down the back); the cape over the body.
- **Hats** (`hat`, colour `hatc`): hood, helmet (with `plume`), witch, crown, tricorn (with `goggles`), tophat,
  bandana, beret, headband, ribbon.
- **Extras** (`extras`): elf (pointed ears), catears, horns, beard (hair colour), glasses, eyepatch, scarf (`scarfc`),
  flower, goggles (on the forehead). **Cape:** `cape` with a colour, at the sides from the front and over the back from behind.
- **Skin** (`skin`): fair, light, tan, brown, deep, pale, green, blue, or any `#rrggbb`.

## Adding a character

Add an entry to `characters` in `looks.json` (an `id`, then any fields above) and run `gen.py`. Check `preview.png`
(every look in all four directions on grass, 4x) and the walk in the sheet. For a class outfit, add the fields to
`classes`: they go over the hero's own look. Keep the checks in `notes/PROMPT_CHECKS.md` (17: every item at every
size; 18a: the draw order when people stand together).

## Where the looks came from

Each recruit's look follows their name, job and lore in `FOLK_ROWS` and Wake Me There's recruit text: Brom's plumed
helm and red cape, Lira's hood and elf ears, Sela's witch hat, Vladislav's cape and red eyes, Kit's tricorn and
goggles, Mr. Sterling's top hat, Bjorn's beard, Tala's sea-blue hair, Dayang's silver hair, Lumi's pale hood, and so on.
The owner has not approved the looks one by one yet: change any freely.
