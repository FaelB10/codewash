# Performance (mission Performance, DEBT-15)

The game is installed on school computers as a portable `.exe`: every megabyte is unpacked at each launch, and the
music is read from disk while playing. The problem was the weight of the assets, not the code.

## Measures

All measures are reproducible from the repo root, after `npm install` (commands below).

| Measure                                          | Before (`chore/format`) | After                          | Command                                                                                          |
| ------------------------------------------------ | ----------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `dist/` (what goes into the `.exe`)              | **242 MB**              | **33 MB**                      | `npm run build && du -sh dist`                                                                   |
| Portable `.exe` (Electron + game)                | **243 MB**              | **122 MB**                     | `npm run electron:build`, size of `release/LevelUpRPG-Portable.exe`                              |
| Sounds and music                                 | 201 MB (121 WAV)        | **14 MB** (MP3)                | `find public -name '*.mp3' -print0 \| du -cm --files0-from=- \| tail -1`                         |
| Animated images                                  | 36 MB (32 GIF)          | **14 MB** (31 WebP + 1 GIF)    | `find public \( -name '*.gif' -o -name '*.webp' \) -print0 \| du -cm --files0-from=- \| tail -1` |
| Biggest file                                     | `piano3.wav` 48 MB      | `piano3.mp3` 3.3 MB            | `find public -type f -printf '%s %p\n' \| sort -rn \| head -1`                                   |
| One background track (downloaded when it starts) | 12 to 48 MB             | 0.4 to 3.3 MB                  | size of `public/assets/sounds/bgm/*`                                                             |
| JS bundle                                        | 408 KB (117 KB gzip)    | 409 KB (+1 KB: loading screen) | `npm run build` output                                                                           |
| Images of the first screen                       | 2.3 MB                  | **1.25 MB**                    | list the images in DevTools (Network), then add up their sizes in `public/`                      |

## What was done

1. **Music and sounds: WAV → MP3** (`ffmpeg -i x.wav -codec:a libmp3lame -q:a 4 x.mp3`, about 165 kbit/s, more than
   enough for game music). Every duration was checked equal (± 0.1 s) with `ffprobe`. The test
   `soundManager.test.js` checks that every sound the code plays exists in `public/`.
2. **Animated GIFs → animated WebP**, keeping for each image the smallest of: the GIF, a lossless WebP, a lossy WebP
   (quality 80). Lossless wins for pixel art (the axolotls drop from 1.1 MB to 0.5 MB). The test `assets.test.js`
   checks that every image path of `gameData` exists and that no GIF over 1 MB is left.
3. **Loading screen with a percentage** (`LoadingScreen.jsx`): it covers the game until the images on screen have
   loaded, and never blocks more than 10 s.
4. **Lazy loading**: nothing is preloaded. Images load only when a card shows them, and the music is streamed when it
   starts. Smaller files make this lazy loading fast.

## How to add a sound or an image without making the game heavy

- Sound: export to MP3 (`ffmpeg -i in.wav -codec:a libmp3lame -q:a 4 out.mp3`), never WAV.
- Animated image: animated WebP (`ffmpeg -i in.gif -c:v libwebp_anim -lossless 1 -loop 0 out.webp`), and keep the
  lossy version (`-lossless 0 -q:v 80`) if it is smaller. `assets.test.js` fails if a GIF over 1 MB comes back.

## Not done (and why)

- The Electron start time was not compared before/after. After: the window opens about 14 s after the first
  click on the portable `.exe` (it unpacks itself first), measured while another build was running, so it is an upper
  bound. The `.exe` sizes were measured on 29/11 by building `main` before (`7e2cecf`) and after (`fccb32d`) this mission.
- PNG/JPG images (6 MB) were left as they are: small gain for a risk of blurring the pixel art.
