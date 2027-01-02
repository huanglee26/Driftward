# Playing together without a computer

One phone hosts, up to seven friends on the same Wi-Fi or on its hotspot join. No internet is needed.

| File | What it is |
|---|---|
| `game/world.js` | The rules of a shared world. The same file runs on a computer (`server/server.js`) |
| `game/host.js` | The host's side in the game: letting friends in, the pages, the QR code |
| `nearby/Door.java` | The door on the network. Plain Java, no Android: carries messages, hands the game to browsers |
| `nearby/Near.java` | The Android part: opens the door, lets the world be found, looks for others |
| `tests/nearby.py` | The real door with three players in browsers. Needs a JDK |

## Putting it into the app
1. Add both Java files to the app (package `app.driftward`).
2. Before the page loads: `web.addJavascriptInterface(near = new Near(this, n -> getAssets().open("game/" + n)), "DriftNear");` In `onDestroy`: `near.close();`. Only the game's own page may be shown in that WebView.
3. Permissions, none of which asks the player anything: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`, `CHANGE_WIFI_MULTICAST_STATE`, `WAKE_LOCK`.
4. The page must be allowed to call `ws://` addresses: `android:usesCleartextTraffic="true"`, and if the page's own address is `https://`, also `MIXED_CONTENT_ALWAYS_ALLOW`.
5. Keep the screen on while `near` hosts. When the host leaves the app the world waits 30 seconds, then friends go on alone.
6. Up to target SDK 36 that is all. From target SDK 37 on, Android asks for `ACCESS_LOCAL_NETWORK` while the app runs.

## Who gets in
Every friend waits until the host says yes, once per evening. One device can take three places at most, and who says nothing for ten seconds is sent away. The page of the host is known by a word that changes each time, and only from the same phone. What is said travels unencrypted over the Wi-Fi, so this is for a network you trust.

## Still to be tried on real phones
Whether phones find each other on a hotspot, how warm the host gets, how many friends one phone carries.
