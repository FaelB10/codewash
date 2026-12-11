# How to add a language

The language button (🌐 icon, top right) lists every file found in `src/i18n/locales/`.
**Adding a language means adding one JSON file, with no code change.**

## Steps

1. Copy `src/i18n/locales/fr.json` to `src/i18n/locales/<code>.json`, where `<code>` is the
   [two-letter language code](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes) (`de`, `es`, `it`...).
   Start from `fr.json` rather than `en.json`, because it also lists the game texts (achievements, skills, badges).
2. Change `"languageName"` to the language's name written in that language (`"Deutsch"`, `"Español"`).
3. Translate the **values** only. Never change the keys (left side) or the `{placeholders}`:
   `"levelReached": "LEVEL {level} REACHED!"` → `"levelReached": "STUFE {level} ERREICHT!"`.
4. Run `npm test`. The test `every other language has every English key` lists any missing key.
5. Run `npm run dev`, pick the language in the menu and look around.

The game remembers the player's choice. On first launch it uses the system language when the game has it,
otherwise English.

## Where the texts come from

| Keys                                                                          | English source                                                   | Notes                                                                                                                         |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Everything at the top level of `en.json` (`settings`, `menu`, `bugReport`...) | `en.json`                                                        | Required in every language (checked by the tests).                                                                            |
| `achievements.<id>.name / description / tiers`                                | `src/constants/achievements.js`                                  | Optional. A missing key shows the English text.                                                                               |
| `tiers`, `badges.<name>`                                                      | `src/constants/achievements.js`, `BADGE_TIERS` in `gameData.jsx` | Optional.                                                                                                                     |
| `skills.<id>`, `skillData.<id>.*`                                             | `SKILL_DATA` in `gameData.jsx`                                   | Optional. Only the default skill names are translated: theme-specific names (K-Pop, Pokémon) stay as each theme defines them. |
| `cosmetics.<effect id>.*`                                                     | `CosmeticsDrawer.jsx`                                            | Optional.                                                                                                                     |

## Not translated, on purpose

- **The learning content**: the words to read and spell, and the mob and item names inside the games.
  The game teaches English reading and spelling, and speech recognition listens for English words.
  Translating them would need new word lists for each language, not just a translation.
- Profile names ("Player 1"...): the player can rename them.

## For developers

```jsx
import { useTranslation } from '../../i18n';

const { t, lang, setLang } = useTranslation();
t('settings.title'); // "Settings" / "Paramètres"
t('loot.levelReached', { level: 20 }); // fills {level}
t(`achievements.${id}.name`, { defaultValue: name }); // data text: falls back to the English source
```

A new `t('some.key')` must exist in `en.json`, or the test `every t('literal') key used in the code exists` fails.
