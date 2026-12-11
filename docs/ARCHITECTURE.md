# Architecture (5-minute tour)

Level Up RPG is a single-page React app. Vite builds it, and Electron wraps it as a Windows `.exe`.
There is no backend: all state lives in the browser (`localStorage`). The only outgoing network calls are bug reports
and speech recognition (theme manifests are local files); the font, images and sounds are bundled, so the game works offline.

_Up to date with the final `main` after PRs #41 to #64 (29/11/2026). The full, generated module graph is in
[DEBT.md §1](DEBT.md#1-carte-du-code) (`npm run deps:graph`)._

## The picture

```mermaid
flowchart TD
    main[main.jsx<br/>error log, LanguageProvider, LoadingScreen, bundled font] --> App
    App[App.jsx<br/>skills state, combat, mic, rendering]
    App --> Hooks[hooks/<br/>useSave: save keys, safe load · useGameState: profile, theme, stats<br/>applyXpAndLevelUp: pure XP / level / rank step]
    App --> SkillCard[skills/SkillCard.jsx<br/>one skill card: mob, HP, idle / battle]
    SkillCard --> Games[skills/games/<br/>MemoryGame · PatternsGame · ChallengeArea<br/>MathInput · WritingInput · useSafeTimeout]
    SkillCard --> CardParts[skills/<br/>MobPortrait · BattleInfoPanel · DifficultyAdjuster]
    App --> Drawers[drawers/<br/>Menu · Settings · Cosmetics]
    App --> Modals[modals/<br/>Reset · BugReport]
    App --> UI[ui/<br/>LanguageMenu · AchievementToast · PixelHeart...]
    App --> Phantom[PhantomEvent.jsx]
    App --> Styles[ui/GlobalStyles.jsx<br/>imports styles/*.css]

    App --> gameUtils[utils/gameUtils.js<br/>pure rules: damage, XP, mobs, questions]
    Hooks --> gameUtils
    App --> achievementUtils[utils/achievementUtils.js<br/>pure rules: unlocks, tiers]
    App --> soundManager[utils/soundManager.js<br/>the only place that plays audio<br/>theme playlist: setTracks]
    Games --> soundManager
    App --> themeLoader[utils/themeLoader.js<br/>reads themes/id/theme.json]
    App & Hooks --> platform[utils/platform.js<br/>clock, storage, random: injectable]
    Modals --> bugReport[utils/bugReport.js<br/>builds and sends reports]
    bugReport --> errorLog[utils/errorLog.js<br/>last 200 warnings / errors]

    gameUtils --> data[constants/<br/>gameData: THEME_CONFIG, THEMES_LIST · achievements]
    achievementUtils --> data
    App & SkillCard & Games & Drawers & Modals & UI --> i18n["i18n/<br/>t(), locales/*.json"]

    platform -. localStorage .-> Storage[(saves)]
    themeLoader -. fetch .-> Themes[(public/themes/*/theme.json)]
    App -. webkitSpeechRecognition .-> Mic((microphone))
    soundManager -. new Audio, MP3 .-> Speakers((speakers))
    bugReport -. HTTPS POST .-> Discord((Discord webhook))
```

## Layers and rules

| Layer            | Files                                                                                                                                        | Rule                                                                                                                                                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data**         | `src/constants/`                                                                                                                             | Plain objects: mobs, words, themes, achievements. No logic. A test checks that every asset path exists.                                                                                                                                                             |
| **Domain**       | `utils/gameUtils.js`, `utils/achievementUtils.js`, `utils/mobDisplayUtils.js`, `applyXpAndLevelUp` (`hooks/useGameState.js`)                 | Pure functions, no I/O. Covered by characterization tests. `Math.random` is still called directly in `gameUtils` (DEBT-08): tests stub it.                                                                                                                          |
| **I/O adapters** | `utils/platform.js`, `hooks/useSave.js`, `utils/soundManager.js`, `utils/bugReport.js`, `utils/errorLog.js`, `utils/themeLoader.js`, `i18n/` | `platform` holds the clock, storage and random given to `App` and the hooks (ADR 0003). All audio goes through `soundManager` (a test fails if any other file calls `new Audio`). The network goes through `bugReport` and `themeLoader` (`fetch` can be injected). |
| **UI**           | `src/components/`, `App.jsx`                                                                                                                 | React components. All visible text goes through `t()`. Each mini-game is its own component, mounted only during a battle: its state starts fresh, and its timers (`useSafeTimeout`) are cancelled when the battle ends.                                             |
| **Styles**       | `src/index.css` (Tailwind), `src/styles/*.css`                                                                                               | Real CSS files bundled by Vite: base animations, card borders, auras, carousel.                                                                                                                                                                                     |

## Where things live

- **State**: skills and battle state are in `App.jsx` (`useState`); profile, theme and stats in `hooks/useGameState`.
  It is saved to `localStorage` under `heroSkills_v23_p<profile>` (key list in [RUNBOOK.md](RUNBOOK.md#4-progress-lost-or-a-save-looks-broken)).
  Save keys and the safe load live in `hooks/useSave` (#55). The rest of `App.jsx` (combat, mic, rendering) is not split
  yet: see [DEBT.md §6](DEBT.md#6-dette-résiduelle).
- **Mini-game state**: inside each component of `skills/games/` (deck and pairs for Memory, sequence for Patterns,
  typed answer for Math and Writing).
- **Themes**: `public/themes/<id>/theme.json` (background, logo, music playlist) on top of `THEME_CONFIG` in
  `constants/gameData.js`. How to add one: [HOW_TO_ADD_A_THEME.md](HOW_TO_ADD_A_THEME.md).
- **Language**: `LanguageProvider` (React context) + `localStorage['language_v1']`.
- **Assets**: `public/assets/` (images, `sounds/ui`, `sounds/mob/<mob>`, `sounds/bgm`, `sounds/axolotl`), referenced by
  relative paths so that Electron can load them from `file://`. Sounds are MP3 and animated images WebP
  (see [PERFORMANCE.md](PERFORMANCE.md) before adding one). The VT323 font comes from `@fontsource/vt323`.

## How a turn works (Reading skill example)

1. The player clicks **Enchant!** on a card. `App` picks a mob (`getMobForSkill`) and a question (`getReadingWord`).
2. The mic listener (`webkitSpeechRecognition`, `en-US`) fills `spokenText`. `ChallengeArea` shows the word and flashes
   the box red for 500 ms when the spoken word is wrong.
3. On success, `App.handleSuccessHit` computes damage (`calculateDamage`), plays sounds (`playMobHurt` / `playMobDeath`),
   gives XP (`calculateXPReward`); `applyXpAndLevelUp` returns the new level and the ranks won, then `App` shows the
   rank popup and checks achievements (`getNewlyUnlockedAchievements`).
4. The new state is saved to `localStorage`.

## Tooling

| Need             | Command                                                 | Notes                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Run              | `npm run dev` / `launch.bat`                            | Vite on http://localhost:5173                                                                                                                                                             |
| Desktop          | `npm run electron:dev`, `npm run electron:build`        | Portable exe in `release/`                                                                                                                                                                |
| Tests            | `npm test`, `npm run coverage`, `npm run coverage:diff` | Vitest. Component tests use jsdom (`// @vitest-environment jsdom`). `coverage:diff`: coverage of the lines added since the code we received.                                              |
| Lint             | `npm run lint`                                          | ESLint 9 flat config                                                                                                                                                                      |
| Format           | `npx prettier --check .` / `--write .`                  | Prettier                                                                                                                                                                                  |
| All checks       | `npm run ci`                                            | Prettier, lint, coverage thresholds, build: what `.github/workflows/ci.yml` runs (GitHub Actions is blocked by the organisation billing, so run it before merging). CodeQL: `codeql.yml`. |
| Duplication      | `npm run duplication`                                   | jscpd                                                                                                                                                                                     |
| Dependency graph | `npm run deps:graph`                                    | Prints the Mermaid graph of `src/` imports                                                                                                                                                |

## Decisions and debt

- Why things are the way they are: [docs/adr/](adr/).
- What is still wrong and in which order we fix it: [docs/DEBT.md](DEBT.md). Every change: [CHANGELOG.md](../CHANGELOG.md).
- How-tos: [BUG_REPORTING.md](BUG_REPORTING.md), [HOW_TO_ADD_A_LANGUAGE.md](HOW_TO_ADD_A_LANGUAGE.md),
  [HOW_TO_ADD_A_THEME.md](HOW_TO_ADD_A_THEME.md),
  [PERFORMANCE.md](PERFORMANCE.md), [RUNBOOK.md](RUNBOOK.md).
