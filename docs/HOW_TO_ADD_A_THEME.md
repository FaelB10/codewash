# How to Add a Theme

A theme changes the background, the logo, the memory card back and the music. Mobs are the same in every theme.
Example below: a `jungle` theme.

## 1. Add the files

- Folder `public/themes/jungle/` with your files: `background.webp` (about 1024x560), `logo.webp`
  (transparent, about 1600x360), `memorycard.webp` (portrait, about 512x768) and, if you want, music in `.mp3`.
- Use WebP and MP3 to keep the game light (see [PERFORMANCE.md](PERFORMANCE.md)).

## 2. Create `public/themes/jungle/theme.json`

```json
{
  "id": "jungle",
  "assets": {
    "background": "themes/jungle/background.webp",
    "logo": "themes/jungle/logo.webp"
  },
  "sounds": {
    "bgm": ["themes/jungle/music1.mp3", "themes/jungle/music2.mp3"]
  }
}
```

`sounds.bgm` is the theme playlist; without it the game plays all the default tracks.
You can also reuse the tracks of `public/assets/sounds/bgm/`.

## 3. Declare the theme (3 places, copy an existing theme)

- `src/utils/themeLoader.js`: add `'jungle'` to `THEME_IDS`.
- `src/constants/gameData.js`, `THEMES_LIST`: `{ id: 'jungle', name: 'Jungle', img: 'themes/jungle/background.webp' }`
  (the picture of the theme menu).
- `src/constants/gameData.js`, `THEME_CONFIG`: copy the `space` entry, rename it `jungle` and set `cardBack`
  (and optionally the skill names in `skills`).

## 4. Check

`npm test` checks that every image path of `gameData.js` exists. Then `npm run dev`, menu ✨, pick the theme.
