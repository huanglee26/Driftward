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

## The look, part by part (version 2)

Version 1 was too thin and too plain: the owner said it did not look like Wake Me There's characters. Version 2 is
built on measurements of those characters (proportions and colour rules only; every shape is drawn by `gen.py`):

- **The head is most of the sprite.** A hair mass from row 2 to row 11, nearly the full 16-px width, puffing out to the
  frame's edges at the cheeks (rows 9-10) and down beside the face. The face is a small window low in it: rows 8-12,
  columns 4-11. (`hair_shape`, `face_window`)
- **Eyes** are 3 x 3 and sit low (rows 8-10, columns 4-6 and 9-11): a dark top, then dark / pale / dark, then a white
  glint beside the coloured iris. A blush on row 12 under each eye; no mouth. Side views: one eye, one blush.
- **Hair has no outline outside it.** Its own darkest tone is its edge. Inside: the base, darker strands running down,
  and light dashes across the crown for the sheen. Styles (`hair`): short, bob, medium, long, spiky, twin, pony, bun,
  shaggy, bald. Fringes (`fringe`): straight, spiky, part, swept, open.
- **A short, wide body**, rows 13-16: a collar row, the chest, arms held out with the hands at the sides (columns 2-3
  and 12-13). Short legs on row 17 and two shoes on row 18. Everything that is not hair gets a **black outline**
  outside it.
- **Colour ramps shift hue**: each colour gives hi, light, base, shade and dark; lights lean toward yellow, shadows
  toward blue-purple (`ramp`). Pick bright, saturated bases; the ramp does the shading.
- **Walking**: a step frame bobs the whole sprite down a pixel, lifts one foot and raises the other hand. Side views
  swing the arm and part the legs. Left is the right view mirrored. From behind: all hair, the back, the cape.
- **Clothes** (`outfit`): tunic, vest, coat, suit (a white shirt front), armor (light plates, shoulder pads), robe and
  dress (to the shoes), rags. With `cloth`, `trim`, `sleeve`, `pants`, `boots`, `belt` / `beltc`, `collar`, `cape`.
- **Hats** (`hat`, `hatc`): hood, helmet (`plume`), witch, cap (a soft pointed cap that flops over), crown, tricorn
  (`goggles`), tophat, bandana, beret, headband, ribbon. A full hat tucks spikes and buns away.
- **Extras** (`extras`): elf (long ears out at the cheeks), catears, horns, beard, glasses, eyepatch, scarf (`scarfc`),
  flower, goggles.
- **Skin** (`skin`): fair, light, tan, brown, deep, pale, green, blue, or any `#rrggbb`.

## Adding a character

Add an entry to `characters` in `looks.json` (an `id`, then any fields above) and run `gen.py`. Check `preview.png`
(every look in all four directions on grass, 4x) and the walk in the sheet. For a class outfit, add the fields to
`classes`: they go over the hero's own look. Keep the checks in `notes/PROMPT_CHECKS.md` (17: every item at every
size; 18a: the draw order when people stand together).

## Where the looks came from

Each recruit follows their colours and features in Wake Me There: Lira's green hair and orange tunic, Sela's blue
hair and pink dress, Tomas's white bandana and beard, Mira's purple hair and cape, Pip's and Goldie's pointed caps and
elf ears, Morwen's grey cap, Vladislav's red band and pale cape, Jax's gold cape, Sterling's suit and orange tie,
Bjorn's grey hood and ginger beard, Kit's gold hood and teal hair, and so on. The hero is Wake Me There's orange-haired
hero; the class outfits are new.
