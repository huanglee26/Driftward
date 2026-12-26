# Prompt: the checks before every push

For any AI working on Driftward. Follow it before handing the owner a build or pushing a change. It is the owner's bug
and UI checklist from Wake Me There (December 2026), filled in for this repo.

---

You are working on **Driftward**: a pixel action RPG on a map of the real Earth, made of plain browser scripts in `game/`
(no libraries, no build step, one shared global scope), tested by `tests/smoke.py` in a headless browser, played in a
phone browser now and wrapped as an Android app later. Before you hand the owner any build, follow this checklist. Tell
the owner which checks you ran, what each found, and anything you could not check. Never call a change done or ready while
a check is failing or was skipped without saying so.

## Set up once
1. **Test harness.** `tests/smoke.py` plays the game in a headless browser at four sizes and saves screenshots to
   `test-shots/`. Run it before every push. Write long test output to a file instead of piping it (pipes buffer and look
   like hangs).
2. **Every automatic check in CI.** `.github/workflows/test.yml` runs a syntax check and the smoke test on every push.
   It checks every `game/*.js`, looks for clashing top-level names (`node tools/check_globals.js`), and runs the smoke test
   and the text sweep (`python3 tests/text_sweep.py`). Add a new check there whenever you write one.

## Code checks (every change)
3. **Name clashes.** All scripts share one global scope (handover section 3), so no two files may declare the same
   top-level `var`, `let`, `const`, `function` or `class`. List them across `game/*.js` and fail on a new duplicate. Give
   every new system its own prefix.
4. **Extend, don't replace.** Wrap an existing function (`name = (...a) => { ... old(...a) ... }`) instead of declaring it
   again, and keep its return shape exactly. Shared functions in `engine.js` and `rpg.js` change only in a small commit of
   their own (handover section 8).
5. **Every action returns a full result or a clear error**, never an empty object or nothing. Check every place the UI
   calls into a system (panels, buttons, the Talk and Seal button) and the shape of what comes back.
6. **Filters and allow-lists** (when the Android wrapper or any bridge arrives): every name the UI sends must pass the
   filter, and a refused call must answer with an error, not silence.
7. **Guard the UI against bad answers.** An empty or broken result keeps the old state and shows a message. It never
   resets the screen or wipes the save.
8. **Compile for the real target.** `node --check` on every changed file now; for the Android wrapper later, its own
   compiler. Note which errors are expected.
9. **A test for every bug you fix,** added to `tests/smoke.py`, so the same bug fails the next run.
10. **Device features** (only when the Android wrapper uses them: storage, sound, vibration): the permission list has what
    it needs, and each error (denied, missing, busy, other) gets its own clear message.
11. **Frame-rate independence.** Anything that moves or animates gives the same result at 30 and 60 fps. Smoothing is always
    `value += (target - value) * ease(rate, dt)` (handover section 4). Test both rates.
12. **Scope.** When a change should apply in one place only, test that it does, and that the other places stay as they
    were.

## UI checks (every change that touches what players see)
13. **Sizes.** At least a small phone in portrait (360 x 740) and a phone in landscape (892 x 412). The smoke test also
    runs 390 x 760 and 740 x 360.
14. **Text sweep** on every screen and panel:
    - contrast at least 4.5 : 1, or 3 : 1 for large text, against the real background (the map behind a panel counts);
    - no text under 10.5 px on screen;
    - nothing cut off, overflowing or truncated where the player needs it (a level, a price, a cooldown);
    - no overlaps; edges and baselines line up.
15. **Open every panel and popup in turn** (menu, map, Skills, Stats, Class tree, card album, talk, smithy, any new one).
    Nothing covers the controls the player needs (messages over the attack button, names over health bars), and every
    panel closes.
16. **Page errors.** Collect uncaught errors and console errors on every screen. An error in the test is a real bug until you
    have shown where it comes from; never dismiss it as test-only.
17. **Every item of every list** at every size it appears: all 340 monsters in the atlas and the album, all weapons, all
    skill icons, all recruits. Check each for blank, broken or tiny output, not a sample.
18. **Images and art.** Each one loads, canvases redraw when their picture arrives (nothing stays blank), and there is no
    burst of hundreds of loads at start-up.
18a. **Depth order and spacing** of everything that stands on the ground (houses, trees, props, people). What stands
    higher on the screen is drawn behind what stands lower: sort by the foot (bottom) of each sprite, also across the
    seam of a repeating texture, and keep trunks with their crowns. Houses keep a gap from each other, and their base
    never covers a road, river or water. Test both on purpose-broken input (Wake Me There: smoke.py section 4a).
19. **Review screenshots** before every test build: old next to new when something changed. Look at them yourself before
    sending (CLAUDE.md asks for this too).

## Art and asset checks
20. **Imported art** (generated or bought): match each image to the thing it is meant to be, remove backgrounds, colour
    fringes and guide lines, snap to the pixel grid (one tile is 16 art pixels), keep sizes consistent, and keep feet on
    the same baseline.
21. **Licences and secrets.** This repo is public. Never commit keys, or art whose licence does not allow it (Wake Me
    There's sealed `private-art*.enc` packs, `srw.png` and anything cut or recoloured from them). New art must be the
    owner's own or CC0, and noted in handover section 6.

## Game numbers
22. **Before changing balance or formulas,** print a before-and-after table at several levels or inputs (for example
    Lv 1, 10, 30, 60 and 100, as the class work did) and show it to the owner. Keep the fight times in handover section 4.

## Teamwork (another AI works on this repo)
23. **Before every push:** `git pull --rebase`; small commits, one topic each; resolve conflicts by keeping both sides'
    work.
24. **Handover.** Keep `notes/HANDOVER.md` true in the same commit as the change, and add one line to its log. Claim tasks
    in `notes/TASKS.md` before writing code; don't restructure what another worker owns, wrap it.
25. **Releases** happen only when the owner says so, and only one worker runs one.

## Release (once there is an app)
26. Bump the version everywhere it appears, write player-facing release notes, check the published file matches its
    checksum, then confirm the release is live.
27. **After a release,** if something breaks: find the cause first, fix it, add a check that would have caught it, and
    tell the owner plainly what went wrong.

## Driftward's own rules to check every time
- No alarm, GPS, trip or friend-location features (handover section 1).
- Never show god classes, god weapons, the hidden training or the lore secrets (`notes/LORE.md` section 14) in the game.
- Player text: crisp classic fantasy, cozy, short, with numbers.
- Old saves must still load (the key is `windmere-2`); every new field in `G` has a default.
- Battle sounds are real recorded sounds, softened; no synth tones.
- Sand or dirt surrounds every body of water: sea, lakes, rivers, streams and ponds (the owner, 26 Dec 2026).
- Ground textures (fields, paving, paths) are never cut off: a pattern ends at its own border, not at a town's edge, a cliff,
  water or the side of a chunk (the owner, 26 Dec 2026).
