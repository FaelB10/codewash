# ADR 0002: Translations with JSON locale files and a small `t()` hook

- Status: accepted
- Date: 2026-11-18

## Context

The Translation mission asks for a language button and list in the main menu, a second language, and
"no hardcoding: adding the next language must be trivial". Every UI text was hardcoded in English in JSX (DEBT-13).

## Options considered

| Option                                      | Cost                                                             | Verdict                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `i18next` + `react-i18next`                 | 2 dependencies, configuration, plugins for detection and storage | Rejected: we only need key lookup, placeholders, fallback and persistence. |
| `react-intl` (ICU messages)                 | 1 big dependency, ICU syntax for translators                     | Rejected: too heavy for ~120 strings.                                      |
| **Our own ~40 lines** (`src/i18n/index.js`) | No dependency, 100% tested                                       | **Chosen**                                                                 |

## Decision

- One JSON file per language in `src/i18n/locales/`. `import.meta.glob` loads them all, so the language menu is
  built from the files. Adding a language = adding a file.
- `t(key, vars)` looks the key up in the current language, then in English, then uses `vars.defaultValue`, then
  shows the key. Placeholders use `{name}`.
- Game data texts (achievements, skills, badges, cosmetics) keep their English source in the constants files and are
  translated with `defaultValue`. This keeps the public data and its tests unchanged, and avoids copying the
  English text into `en.json`.
- The choice is saved in `localStorage` (`language_v1`). The first launch follows the system language.
- Tests guard the catalog: every language has every English key, every literal `t('...')` key exists, and
  French covers all game data texts.

## Consequences

- If the plural rules ever matter (Polish, Arabic...), we'll need `Intl.PluralRules` or a library. Today no text needs plurals.
- The learning content (words to read and spell) stays in English, on purpose (see `docs/HOW_TO_ADD_A_LANGUAGE.md`).
- Theme-specific skill names are not translated. Moving them into each theme's data is part of the Themes mission.
