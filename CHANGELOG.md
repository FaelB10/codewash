# Changelog

Tout ce qui a changé depuis la version reçue (commit `1b59c4b`, 16/11/2026), pour suivre chaque changement jusqu'à
sa PR, son issue et son commit.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Chaque PR ajoute sa ligne dans « Non publié ».

Références : `#N` = PR ou issue GitHub, `DEBT-xx` = item du [registre de dette](docs/DEBT.md), `abc1234` = commit sur
`main`. Les PR #3 à #7 et #9 à #12 ont été fusionnées en local puis fermées sur GitHub : le commit de fusion sur `main`
fait foi.

## [Non publié]

### Ajouté

- Registre de dette technique (carte du code, état, I/O, 22 items, métriques, matrice de risque, plan) et guide des
  métriques reproductibles — #1, `472fef5`.
- Registre v2 : une issue par item (#13 à #40), estimations justifiées, graphe de dépendances généré par
  `npm run deps:graph` — #41.
- Lanceur de tests : Vitest, `npm test`, `package-lock.json` commité (DEBT-01, #13) — #2, `a0d22ab`.
- Tests de caractérisation de `gameUtils` et `achievementUtils` — #2, `b06c7e2`.
- Tests de caractérisation de `soundManager` et `mobDisplayUtils` (ils ont trouvé DEBT-24 et DEBT-25) — #3, `74aa939`.
- Couverture (`npm run coverage`, v8) et tests de composants (jsdom + Testing Library) — #10, `49abf7e`.
- **Mission Bug Reporting** : formulaire (description, captures, sauvegarde, journal d'erreurs, infos de l'appareil)
  envoyé à un webhook Discord configurable dans `.env` ; ADR 0001, `docs/BUG_REPORTING.md` (DEBT-14, #26) — #10,
  `e92636c`.
- Journal des 200 dernières erreurs et avertissements, joint au rapport de bug (DEBT-19, #31) — #10, `e92636c`.
- **Mission Translation** : bouton de langue, anglais et français, une nouvelle langue = un fichier JSON ; ADR 0002,
  `docs/HOW_TO_ADD_A_LANGUAGE.md` (DEBT-13, #25) — #11, `1ac9cb3`.
- `docs/RUNBOOK.md` (que faire si ça casse en pleine journée) et `docs/ARCHITECTURE.md` (visite en 5 minutes) — #12,
  `0167496`.
- Guide d'installation Windows, `launch.bat`, `.gitignore` — `122f0d9`.
- **Mission Performance** : sons et musiques en MP3, images animées en WebP (`dist/` 242 → 33 Mo), écran de
  chargement avec pourcentage, `docs/PERFORMANCE.md` (DEBT-15, #27) — #48, `fccb32d`.
- Tests de caractérisation des 6 mini-jeux de `SkillCard` — #44, `a386da8`.
- Prettier et formatage de tout le dépôt (`npx prettier --check .`) — #50 (Axel), `d32be35`.
- Test qui vérifie que chaque image de `gameData` existe (il liste 4 images de thèmes manquantes, DEBT-12) — #48.
- Tests de caractérisation d'`App.jsx` : sauvegarde, combat, XP, rangs, mort du joueur (DEBT-04, #16) — #53 (Axel), `a22b663`.
- CI GitHub Actions (Prettier, lint bloquant, couverture avec seuils 70/65/85/70, build), CodeQL, et `npm run ci`
  pour lancer les mêmes vérifications en local (DEBT-02, #14) — #51 (Axel), `2c83765`.
- **Mission Themes** : thèmes Fantasy et Space (fond, logo, dos de carte, musique), manifeste `theme.json`,
  `docs/HOW_TO_ADD_A_THEME.md` (DEBT-12, #24) — #58 (Axel), `7222809`.
- `npm run duplication` (jscpd) ; duplication et taille du `.exe` mesurées dans `DEBT.md`, `METRICS.md` et
  `PERFORMANCE.md` — #61, `71b148e`.
- Section « Dette résiduelle » de `DEBT.md` : ce qui reste, pourquoi, par où reprendre — #64.
- `npm run coverage:diff` (couverture des lignes ajoutées depuis le code reçu), schéma d'`ARCHITECTURE.md` et carte du
  code de `DEBT.md` à jour avec le `main` final — #65.

### Modifié

- `SkillCard` joue tous ses sons via `soundManager` (le volume des réglages s'applique enfin) ; un test échoue si un
  autre fichier crée un son (DEBT-09, #21) — #9, `6f99cbf`.
- Le test des mots de lecture est déterministe — #2, `768be56`.
- `SkillCard` découpé en un composant par mini-jeu (`skills/games/`) : complexité 109 → 33, lint à 0, minuteurs
  annulés en quittant le combat (DEBT-11, #23 ; DEBT-03 ; DEBT-20) — #45, `1796f0c`.
- Les 1 300 lignes de CSS de `GlobalStyles.jsx` passent dans `src/styles/*.css` (DEBT-16, #28) — #47, `9ce3573`.
- Lint à 0 : corrections dans `App.jsx`, `gameData.jsx` renommé en `gameData.js` (DEBT-03, #15) — #52 (Axel),
  `a2d605f`.
- `DEBT.md` v3, `CHANGELOG` et `ARCHITECTURE.md` à jour après #41 à #50 — #59, `f86a8d8`.
- La police VT323 est embarquée dans le jeu au lieu de Google Fonts : fonctionne hors ligne (DEBT-16, #28) — #49,
  `7e2cecf`.
- Horloge, hasard et stockage injectés dans `App` ; ADR 0003 (DEBT-08, #20) — #54 (Axel), `b440a5c`.
- Sauvegarde et chargement dans `useSave`, `JSON.parse` protégé (DEBT-06, #18 ; DEBT-07, #19) — #55 (Axel), `722d67d`.
- Profil, thème et stats dans `useGameState` ; XP, niveaux et rangs calculés par `applyXpAndLevelUp`
  (DEBT-04, #16 ; DEBT-05, #17) — #57 (Axel), `f10e88b`.
- README : arborescence du projet à jour — #62, `7167c95`.

### Corrigé

- Aucun son d'interface ni de mob ne jouait : chemins un dossier trop profond (DEBT-24, #36) — #4, `fcc40ce`.
- Soustractions à résultat négatif dans le défi de maths (DEBT-23, #35) — #5, `1957dc3`.
- `CROCODILE` (9 lettres) dans la liste des mots de 8 lettres (DEBT-26, #38) — #6, `a21b15d`.
- Mobs sans son de blessure ou de mort : ils jouent l'autre son (DEBT-25, #37, 7 mobs encore muets) — #7, `9214a86`.
- Sons de réussite et d'échec des mini-jeux qui pointaient vers des fichiers inexistants (DEBT-27, #39) — #9,
  `6f99cbf`.
- Sur un petit écran, les boutons du bas (ENCHANTER, bug, cœurs) étaient hors de l'écran : le jeu défile
  (DEBT-28, #40) — #43, `4f82b07`.
- Trois textes de combat restés en anglais (« Game Over », « Retry », « BATTLE ») sont traduits (DEBT-13) — #46,
  `330347d`.
- Le badge Obsidian (palier 8, niveau 160) se gagne enfin et la popup de rang montre le badge du palier atteint ;
  métadonnées de `package.json` (DEBT-18, #30 ; DEBT-22, #34) — #56 (Axel), `d9334a3`.
- Images de thèmes manquantes (logo de Spy, dos de carte de K-Pop, Pokemon et Spy) et fond du thème Spy
  (DEBT-12, #24) — #58 (Axel), `7222809`.
- Titre de la fenêtre : « Level Up RPG » au lieu de « eliott-rpg-game » (DEBT-22, #34) — #63, `76d1c14`.

### Supprimé

- Code mort `MenuDrawer_old.jsx` (DEBT-17, #29) — #8, `b54ae8f`.

## [0.0.0] — 2026-11-16

Version reçue : import du jeu Level Up RPG tel que livré (`1b59c4b`). Son état est décrit dans la version 1 du
[registre de dette](docs/DEBT.md).
