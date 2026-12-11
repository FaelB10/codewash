# Runbook: something broke during a school day

For the person on duty. Each section is **symptom → quick check → fix**. Go from top to bottom, and stop as soon as it works.

> First reflex for any problem: ask the player to click the 🐛 button and send a report.
> It carries the error log, the save and the device info (see [BUG_REPORTING.md](BUG_REPORTING.md)).
> In the packaged `.exe`, DevTools are disabled (`electron/main.cjs`): the bug report is the only way to get the logs.

## 1. The game does not start

| Check                                          | Fix                                                                                                                  |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Portable `.exe`: nothing happens for ~10 s     | That's normal on first launch: the portable exe unpacks itself (~250 MB of assets). Wait 30 s before clicking again. |
| `.exe` blocked by Windows SmartScreen          | "More info" → "Run anyway" (the exe is not signed).                                                                  |
| From source: `launch.bat` says Node is missing | Install Node 20 or 22 LTS, reopen the terminal.                                                                      |
| From source: `npm install` fails               | Delete `node_modules`, run `npm ci` (it uses `package-lock.json`, so you get exactly the tested versions).           |
| White window in Electron dev                   | `npm run electron:dev` builds first. If `dist/` is missing or old, run `npm run build`.                              |

## 2. No sound

1. **In-game volumes**: Settings → Audio, check that music and effects are not at 0 %.
2. **Windows volume** and the right output device.
3. Music starts only after the first click: browsers block autoplay. That's expected.
4. A single mob is silent: 7 mobs have no sound file at all (Bogged, Breeze, Parched, Herobrine, Witch, Warden, Creaking).
   This is known debt (DEBT-25), not an outage.
5. All game sounds silent after an update: run `npm test`. The sound tests check that every file the code plays exists in `public/`.

## 3. The microphone (Reading skill) does not react

| Check                                 | Fix                                                                                                                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| The card says "Mic permission denied" | Allow the microphone for the app or site (Windows: Settings → Privacy → Microphone).                                                                 |
| The card says "Mic not available"     | Speech recognition (`webkitSpeechRecognition`) only exists in Chrome / Edge / Electron. Firefox has none.                                            |
| It listens but never understands      | Speech recognition needs **internet** (Google's service) and expects **English** (`en-US`), even when the interface is in French. Check the network. |
| Nothing works                         | Use the "Skip / Manual Success" link on the card so the child can keep playing.                                                                      |

## 4. Progress lost or a save looks broken

Saves live in the app's `localStorage`. Nothing is sent to a server.

| Key                                                               | Content                                                           |
| ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| `heroSkills_v23_p1` / `_p2` / `_p3`                               | Skills, theme and stats of profile 1 / 2 / 3                      |
| `heroSkills_v23`                                                  | Old single-profile save, read for profile 1 when `_p1` is missing |
| `currentProfile_v1`, `heroProfileNames_v1`, `heroParentStatus_v1` | Selected profile, names, parent flags                             |
| `borderEffect_p<n>`, `borderColor_p<n>`                           | Cosmetics                                                         |
| `language_v1`                                                     | Chosen language                                                   |

- **Wrong profile selected?** Settings → Select File. That's the most common "lost progress".
- **Restore from a bug report**: the report's `save.json` holds every key above. In a dev build (`npm run dev`), open
  DevTools → Console and run, for each key: `localStorage.setItem('<key>', '<value from save.json>')`, then reload.
- A corrupted save does not crash the game: the loader logs a warning and starts from defaults (DEBT-07 tracks
  making this safer).

## 5. The bug report button says "not configured" or fails

| Message                           | Fix                                                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| "Bug reporting is not configured" | This build was made without `.env`. Set `VITE_BUG_REPORT_URL` and rebuild ([BUG_REPORTING.md](BUG_REPORTING.md)). |
| `HTTP 404`                        | The Discord webhook was deleted. Create a new one, update `.env`, rebuild.                                        |
| `HTTP 429`                        | Too many reports in a short time (Discord rate limit). Wait a minute.                                             |
| `Failed to fetch`                 | No internet. The form keeps the text, so the player can retry later.                                              |

## 6. Wrong language

Use the language button (top right) and pick the language. If the menu is unreadable, delete the `language_v1` key
(see section 4) and the game goes back to the system language.

## 7. A release is broken: roll back

1. Give the players the previous `LevelUpRPG-Portable.exe`: every push to `main` publishes a GitHub Release `v<run number>`
   (GitHub → Releases → previous version → download the exe).
   Saves stay compatible because the storage keys above have not changed.
2. On GitHub, revert the faulty PR ("Revert" button on the merged PR). The CI must be green before merging the revert.
3. Write down what happened in `docs/DEBT.md` (new item) so it gets a test.

## Before you leave

- Was it a new kind of problem? Add a section here.
- Was it a bug? Make sure there is a GitHub issue or a `DEBT-xx` entry, with a test planned.
