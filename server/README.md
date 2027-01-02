# A private server for friends

It serves the game and joins 2 to 50 players in one world. You need a computer with Node 18 or newer. Nothing else to install.

```
node server/server.js --key OURWORD --name "Our world"
```

| Option | Meaning | If left out |
|---|---|---|
| `--port` | The door it listens on | 8080 |
| `--key` | The password friends type | none: anyone with the address gets in |
| `--max` | Most players, 2 to 50 | 50 |
| `--name` | Name of the world | A private world |
| `--data` | Where guilds are kept | `server/guilds.json` |

## Joining
- **Same Wi-Fi:** find the computer's address (for example `192.168.1.20`). Friends open `http://192.168.1.20:8080` in the phone's browser, then Settings, Play with friends.
- **Friends elsewhere:** the computer must be reachable from outside, by a tunnel program, by opening the port on the router, or on a rented server. Always set `--key` then. A tunnel that gives an `https://` address is best, because the password and the talk are encrypted on the way.
- Open the game **from the server's own address**. A page opened from `https://` may not call a server without encryption, so a copy of the game hosted elsewhere cannot join.

## Good to know
- Each player's hero is saved in his own browser, for that address. To bring one from elsewhere: Settings, Your hero, "Take your hero along" there and "Bring a hero here" here.
- The server keeps guilds and nothing else about players. It does not write down what is said.
- After ten wrong passwords in a minute an address has to wait a minute. Behind a tunnel everybody has the same address, so then newcomers wait too. Who is inside stays inside.
- It trusts its players: made for friends. Do not run it as a public server.
- Stop it with Ctrl+C. Players go on alone, and join again when it is back.
