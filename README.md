# 🧼 CodeWash - Level Up RPG

> Projet réalisé à Epitech Nice, republié ici en une seule version, sans l'historique de travail.
>
> **Équipe :** Faël Baadi et Axel.
>
> **Rôle de Faël :** reprise d'un jeu fourni par l'école ; le détail par changement est dans `CHANGELOG.md` et `docs/DEBT.md`.

![Aperçu](docs/apercu.webp)

> **Fichiers retirés :** les images et les sons du jeu (`public/assets/`) ne sont pas publiés, car ils viennent en partie de Minecraft (Mojang). Le projet s'installe et se compile, mais le jeu s'affiche sans images ni sons, et les 5 tests qui vérifient la présence de ces fichiers échouent.

> _"Leave your code better than you found it."_ — **The Scout Rule**

Welcome to **CodeWash Inc.**! Our mission is to stabilize, clean up, and enhance the educational RPG designed for 142 AI robot learners.

---

## 🚀 Quick Start Guide

### Prerequisites

- **Operating System:** Windows 10/11 (or Linux/macOS for web builds)
- **Node.js:** `v20.x` or `v22.x` (Recommended: Node 20 LTS or Node 22)
- **Package Manager:** `npm` (comes bundled with Node.js)

### 1. Installation

Clone the repository and install dependencies:

```powershell
npm install
```

### 2. Launching the Application

#### Option A: One-Click Windows Launcher

Double-click `launch.bat` in the project root. It will check your Node.js installation, verify dependencies, and start the development server.

#### Option B: Web Development Server (Vite)

Starts the development server with Hot Module Replacement (HMR):

```powershell
npm run dev
```

Open your browser at [http://localhost:5173](http://localhost:5173).

#### Option C: Desktop Electron Mode

Runs the game in an Electron desktop window:

```powershell
npm run electron:dev
```

#### Option D: Standalone Windows Executable

Builds the client and packages a portable Windows `.exe` into `release/`:

```powershell
npm run electron:build
```

---

## 🔍 Code Linting

Verify JavaScript code standards using ESLint:

```powershell
npm run lint
```

---

## 🧪 Tests

```powershell
npm test           # whole suite, one command
npm run coverage   # same + coverage report
npm run ci         # everything the CI checks: Prettier, lint, coverage thresholds, build
```

Run `npm run ci` before merging: GitHub Actions does not start on this repository (organisation billing), see [docs/DEBT.md](docs/DEBT.md) (DEBT-02).

---

## 🌐 Languages

Click the language button (top right, next to fullscreen) and pick a language. The game remembers it.
English and French are included. To add one, copy a JSON file; see [docs/HOW_TO_ADD_A_LANGUAGE.md](docs/HOW_TO_ADD_A_LANGUAGE.md).

---

## 🐛 Bug Reporting

Players click the bug button (bottom right), describe the problem and can attach screenshots; the game save,
the error log and device info are attached too. To choose who receives reports, copy `.env.example` to `.env`,
set `VITE_BUG_REPORT_URL` to a Discord webhook and rebuild. Details: [docs/BUG_REPORTING.md](docs/BUG_REPORTING.md).

---

## ⚡ Performance

The game weighs 33 MB instead of 242 MB: music and sounds are MP3, animated images are WebP, and a loading screen
shows the progress while the first images load. Measures and how to keep the game light: [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

---

## 📜 Changelog

Every change since the version we received, with its PR, issue and commit: [CHANGELOG.md](CHANGELOG.md).
Technical debt and its tracking: [docs/DEBT.md](docs/DEBT.md).

---

## 🏛️ Project Structure

```
CodeWashGame/
├── .github/workflows/
│   └── ci.yml                     # Prettier, lint, tests, build
├── docs/
│   ├── adr/                       # Architecture decisions (one file per decision)
│   ├── ARCHITECTURE.md            # 5-minute tour of the code
│   ├── BUG_REPORTING.md           # Set up who receives bug reports
│   ├── DEBT.md                    # Technical debt register, metrics, risk matrix
│   ├── HOW_TO_ADD_A_LANGUAGE.md   # Add a language (one JSON file)
│   ├── METRICS.md                 # Commands to reproduce every metric
│   ├── MICROPHONE_FEATURE.md      # Web Speech API documentation
│   ├── PERFORMANCE.md             # Asset sizes and how to keep the game light
│   └── RUNBOOK.md                 # What to do when something breaks
├── electron/
│   └── main.cjs                   # Electron main process
├── public/assets/                 # Images (WebP/PNG) and sounds (MP3): mobs, items, skills, themes, badges
├── scripts/
│   └── deps-graph.mjs             # npm run deps:graph (dependency graph)
├── src/
│   ├── components/
│   │   ├── drawers/               # Menu, settings, cosmetics
│   │   ├── modals/                # Reset, bug report
│   │   ├── profile/               # Profile card
│   │   ├── skills/                # SkillCard, mob portrait, battle panel, difficulty buttons
│   │   │   └── games/             # One component per mini-game (memory, patterns, math, writing...)
│   │   └── ui/                    # Language menu, loading screen, toasts, shared widgets
│   ├── constants/                 # Game data: mobs, words, themes, achievements
│   ├── i18n/                      # t(), LanguageProvider, locales/*.json
│   ├── styles/                    # Global CSS (animations, borders, auras, carousel)
│   ├── utils/                     # Game rules, sound manager, bug report, error log
│   ├── App.jsx                    # Root state coordinator
│   ├── main.jsx                   # React entry point (error log, language, loading screen, font)
│   └── index.css                  # Tailwind styles
├── CHANGELOG.md                   # Every change since the received version
├── launch.bat                     # One-click Windows launch script
├── .env.example                   # Bug report webhook (copy to .env)
├── .prettierrc                    # Code formatting rules
├── package.json
└── vite.config.js                 # Vite + test coverage configuration
```

---

## 📋 The Scout Rule

Every modification in this repository must leave the code cleaner than found:

- Document process and decisions.
- Keep dependencies clear and reproducible.
- Write readable, well-commented code.

## Themes

Themes are stored in `public/themes/<name>/` with a `theme.json` manifest (background, logo, music).
See [docs/HOW_TO_ADD_A_THEME.md](docs/HOW_TO_ADD_A_THEME.md) for a step-by-step guide.
