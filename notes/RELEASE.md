# The Android app: releases and updates

One chat (the release chat) builds and publishes, and only when the owner says so. The others push to `main` as before.

## Before a release (the release chat)
1. `git pull`, go through `PROMPT_CHECKS.md`, run every test in `tests/`, look at the pictures.
2. In `android/app/build.gradle` raise `versionCode` by 1 and set `versionName`. Write `notes/releases/v<versionName>.md`: what players get, in plain words.
3. **Test app first:** run "Release the Android app" with `test` (or push a tag `test-1`, `test-2`...). It installs beside the real game as "Driftward Test". The owner tries it on his phone.
4. **Players:** after the owner's go, run it with `players` (or push the tag `v<versionName>`). It tests everything again, builds, signs, compares the game inside the app with `game/`, publishes, and downloads it once more to check it.

Secrets of the repo: `SIGNING_KEY` (the key file as base64, alias `app`) and `SIGNING_PASSWORD`. **Keep a copy of both outside GitHub.** Without them no update can ever reach the players who have the game.

## How the app works
- `android/app/src/main/java/app/driftward/`: `MainActivity` (the page, files, back, camera hole), `Updater`, `Release` (rules without Android, tested by `android/test/ReleaseTest.java`). No libraries. The game is taken straight from `game/`.
- The page runs at `http://localhost/`, served from inside the app. **Never change that address, nor `app.driftward`:** the hero is kept under them.
- `game/app.js` (names start with `ap`) is the page's side and does nothing in a browser. `tests/app.py` checks both sides against each other.
- Playing nearby: `nearby/Door.java` and `nearby/Near.java` are the building chat's. Gradle takes them from there, no copies. `MainActivity` gives them to the page as `DriftNear`.
- Back: closes the binder, a page or a talk; in a fight, in the arena or with friends only the second press leaves (`apBack` in `app.js`).
- Updates: `latest.json` of the newest GitHub release, looked up at the start and every six hours. On Wi-Fi it downloads by itself, on mobile data the player presses the button. Size and SHA-256 are checked, and Android checks the signature. It goes in a minute after the player has left. The first time Android asks for a yes; later ones go by themselves on Android 12 and newer.
- A new file in `game/` may only have letters, digits, `_`, `-` and dots in its name, and no folders.
