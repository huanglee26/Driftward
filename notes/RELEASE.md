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

# The Windows app (PC port chat, 31 Dec 2026)

In `windows/`: Electron, so the same browser engine as in the tests. Same `game/`, same version number and the same owner's yes as above.

- **To make one:** run "Release the Windows app" with `test` or `players`. It builds on Windows, installs the program there, plays it (`tests/windows.py`) and puts it up: `windows-test` for the owner, `windows` for players. Those releases always keep their names, so the link to the download never changes. **Never mark them "latest": the phone reads the latest release.**
- Windows' own notes go into `notes/releases/v<version>-windows.md`; without that file the phone's are used.
- **Never change** `http://localhost/`, nor the names in `windows/builder.js`: the hero is kept under them.
- *Files:* `main.js` window, save, updates; `preload.js` all that the page may ask for (`DriftNative`, `DriftNear`); `door.js` and `near.js` playing nearby, the twins of `nearby/Door.java` and `Near.java`. **Change one door, change both**: `tests/nearby.py` runs with either (`DOOR=node`).
- *The save:* the page's own store, and a copy in `%APPDATA%\Driftward\saves\hero.json` every half minute and at the end, with the last five starts beside it. An empty store is filled from it.
- *Two players in one window* (`game/split.js`, names start with `two`; `DriftTwo` in `preload.js`): the window holds two pages of the same game. Player 2's has a store of its own (`persist:two`) and saves in `saves\\two`. Player 1 hosts a world that opens to this computer only, player 2 walks in, and they are a party. **Only player 1's page reads controllers**; it hands on what player 2's does, so that none moves two heroes. Player 2's page hears no mouse and no keys.
- *Updates:* electron-updater, from `windows/latest.yml` of the release `windows`. The test program never updates itself.
- *Not signed:* Windows warns "Windows protected your PC" at the first start (More info, Run anyway). Only a bought certificate removes that.
- *Try it without packing:* `cd windows && npm install && npm start`.
