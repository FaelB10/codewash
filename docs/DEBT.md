# Registre de dette technique — CodeWash

Document vivant. Chaque PR de refacto cite l'item qu'elle traite (`DEBT-xx`), ferme son issue (`Closes #N`) et met à
jour son statut ici. Toute nouvelle dette découverte (ou introduite) est ajoutée ici **et** en issue (label `debt`).
Mesures : voir [METRICS.md](METRICS.md) pour les commandes. Suivi : [board GitHub Projects](https://github.com/orgs/EpitechBachelorPromo2028/projects/407).

- **Version 1 — 18/11/2026** : état du code tel que reçu (commit `1b59c4b`).
- **Version 4 — 29/11/2026** : `main` final (`76d1c14`) : dette résiduelle (§6), métriques finales, graphe et carte régénérés.
- **Version 3 — 27/11/2026** : après la fusion de #41 à #50 (`main` `fccb32d`) : statuts, mesures avant/après, graphe régénéré.
- **Version 2.1 — 27/11/2026** : statuts mis à jour avec les PR #43 à #49 et les branches d'Axel.
- **Version 2 — 26/11/2026** : une issue par item, justification de chaque estimation, graphe de dépendances généré,
  DEBT-23 à DEBT-28 ajoutés, métriques re-mesurées sur `main` (`51b35fc`).

---

## 1. Carte du code

### Modules et dépendances

Graphe **généré** depuis les imports de `src/` (hors tests) par `npm run deps:graph` (script
[scripts/deps-graph.mjs](../scripts/deps-graph.mjs), sans dépendance). À régénérer après chaque refacto.

```mermaid
graph LR
    App[App] --> components_ui_GlobalStyles[components/ui/GlobalStyles]
    App[App] --> components_ui_SafeImage[components/ui/SafeImage]
    App[App] --> components_ui_PixelHeart[components/ui/PixelHeart]
    App[App] --> components_modals_ResetModal[components/modals/ResetModal]
    App[App] --> components_modals_BugReportModal[components/modals/BugReportModal]
    App[App] --> components_drawers_SettingsDrawer[components/drawers/SettingsDrawer]
    App[App] --> components_drawers_CosmeticsDrawer[components/drawers/CosmeticsDrawer]
    App[App] --> components_drawers_MenuDrawer[components/drawers/MenuDrawer]
    App[App] --> components_skills_SkillCard[components/skills/SkillCard]
    App[App] --> components_PhantomEvent[components/PhantomEvent]
    App[App] --> components_ui_AchievementToast[components/ui/AchievementToast]
    App[App] --> components_ui_LanguageMenu[components/ui/LanguageMenu]
    App[App] --> i18n_index[i18n/index]
    App[App] --> utils_gameUtils[utils/gameUtils]
    App[App] --> utils_mobDisplayUtils[utils/mobDisplayUtils]
    App[App] --> constants_gameData[constants/gameData]
    App[App] --> utils_soundManager[utils/soundManager]
    App[App] --> utils_achievementUtils[utils/achievementUtils]
    App[App] --> utils_platform[utils/platform]
    App[App] --> hooks_useSave[hooks/useSave]
    App[App] --> hooks_useGameState[hooks/useGameState]
    App[App] --> utils_themeLoader[utils/themeLoader]
    main[main] --> App[App]
    main[main] --> i18n_LanguageProvider[i18n/LanguageProvider]
    main[main] --> utils_errorLog[utils/errorLog]
    main[main] --> components_ui_LoadingScreen[components/ui/LoadingScreen]
    components_PhantomEvent[components/PhantomEvent] --> constants_gameData[constants/gameData]
    components_PhantomEvent[components/PhantomEvent] --> utils_soundManager[utils/soundManager]
    hooks_useGameState[hooks/useGameState] --> utils_gameUtils[utils/gameUtils]
    hooks_useGameState[hooks/useGameState] --> hooks_useSave[hooks/useSave]
    hooks_useGameState[hooks/useGameState] --> utils_platform[utils/platform]
    hooks_useSave[hooks/useSave] --> utils_platform[utils/platform]
    hooks_useSave[hooks/useSave] --> utils_achievementUtils[utils/achievementUtils]
    i18n_LanguageProvider[i18n/LanguageProvider] --> i18n_index[i18n/index]
    utils_achievementUtils[utils/achievementUtils] --> constants_achievements[constants/achievements]
    utils_gameUtils[utils/gameUtils] --> constants_gameData[constants/gameData]
    components_drawers_CosmeticsDrawer[components/drawers/CosmeticsDrawer] --> components_ui_SafeImage[components/ui/SafeImage]
    components_drawers_CosmeticsDrawer[components/drawers/CosmeticsDrawer] --> constants_gameData[constants/gameData]
    components_drawers_CosmeticsDrawer[components/drawers/CosmeticsDrawer] --> constants_achievements[constants/achievements]
    components_drawers_CosmeticsDrawer[components/drawers/CosmeticsDrawer] --> i18n_index[i18n/index]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> components_ui_SafeImage[components/ui/SafeImage]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> constants_gameData[constants/gameData]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> constants_achievements[constants/achievements]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> utils_achievementUtils[utils/achievementUtils]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> utils_gameUtils[utils/gameUtils]
    components_drawers_MenuDrawer[components/drawers/MenuDrawer] --> i18n_index[i18n/index]
    components_drawers_SettingsDrawer[components/drawers/SettingsDrawer] --> components_profile_ProfileCard[components/profile/ProfileCard]
    components_drawers_SettingsDrawer[components/drawers/SettingsDrawer] --> i18n_index[i18n/index]
    components_modals_BugReportModal[components/modals/BugReportModal] --> utils_bugReport[utils/bugReport]
    components_modals_BugReportModal[components/modals/BugReportModal] --> utils_errorLog[utils/errorLog]
    components_modals_BugReportModal[components/modals/BugReportModal] --> i18n_index[i18n/index]
    components_modals_ResetModal[components/modals/ResetModal] --> i18n_index[i18n/index]
    components_profile_ProfileCard[components/profile/ProfileCard] --> components_ui_SafeImage[components/ui/SafeImage]
    components_profile_ProfileCard[components/profile/ProfileCard] --> components_ui_ParentalVerificationModal[components/ui/ParentalVerificationModal]
    components_profile_ProfileCard[components/profile/ProfileCard] --> constants_gameData[constants/gameData]
    components_profile_ProfileCard[components/profile/ProfileCard] --> i18n_index[i18n/index]
    components_skills_BattleInfoPanel[components/skills/BattleInfoPanel] --> i18n_index[i18n/index]
    components_skills_DifficultyAdjuster[components/skills/DifficultyAdjuster] --> components_ui_SafeImage[components/ui/SafeImage]
    components_skills_DifficultyAdjuster[components/skills/DifficultyAdjuster] --> constants_gameData[constants/gameData]
    components_skills_DifficultyAdjuster[components/skills/DifficultyAdjuster] --> i18n_index[i18n/index]
    components_skills_MobPortrait[components/skills/MobPortrait] --> components_ui_SafeImage[components/ui/SafeImage]
    components_skills_MobPortrait[components/skills/MobPortrait] --> components_ui_MobWithAura[components/ui/MobWithAura]
    components_skills_MobPortrait[components/skills/MobPortrait] --> components_skills_games_useSafeTimeout[components/skills/games/useSafeTimeout]
    components_skills_SkillCard[components/skills/SkillCard] --> components_ui_ParentalVerificationModal[components/ui/ParentalVerificationModal]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_BattleInfoPanel[components/skills/BattleInfoPanel]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_DifficultyAdjuster[components/skills/DifficultyAdjuster]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_MobPortrait[components/skills/MobPortrait]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_games_ChallengeArea[components/skills/games/ChallengeArea]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_games_MemoryGame[components/skills/games/MemoryGame]
    components_skills_SkillCard[components/skills/SkillCard] --> components_skills_games_PatternsGame[components/skills/games/PatternsGame]
    components_skills_SkillCard[components/skills/SkillCard] --> constants_gameData[constants/gameData]
    components_skills_SkillCard[components/skills/SkillCard] --> utils_gameUtils[utils/gameUtils]
    components_skills_SkillCard[components/skills/SkillCard] --> utils_mobDisplayUtils[utils/mobDisplayUtils]
    components_skills_SkillCard[components/skills/SkillCard] --> i18n_index[i18n/index]
    components_ui_AchievementToast[components/ui/AchievementToast] --> constants_achievements[constants/achievements]
    components_ui_AchievementToast[components/ui/AchievementToast] --> i18n_index[i18n/index]
    components_ui_LanguageMenu[components/ui/LanguageMenu] --> i18n_index[i18n/index]
    components_ui_LanguageMenu[components/ui/LanguageMenu] --> utils_soundManager[utils/soundManager]
    components_ui_LoadingScreen[components/ui/LoadingScreen] --> i18n_index[i18n/index]
    components_ui_MobWithAura[components/ui/MobWithAura] --> components_ui_SafeImage[components/ui/SafeImage]
    components_ui_ParentalVerificationModal[components/ui/ParentalVerificationModal] --> i18n_index[i18n/index]
    components_skills_games_ChallengeArea[components/skills/games/ChallengeArea] --> components_ui_SafeImage[components/ui/SafeImage]
    components_skills_games_ChallengeArea[components/skills/games/ChallengeArea] --> constants_gameData[constants/gameData]
    components_skills_games_ChallengeArea[components/skills/games/ChallengeArea] --> i18n_index[i18n/index]
    components_skills_games_ChallengeArea[components/skills/games/ChallengeArea] --> components_skills_games_MathInput[components/skills/games/MathInput]
    components_skills_games_ChallengeArea[components/skills/games/ChallengeArea] --> components_skills_games_WritingInput[components/skills/games/WritingInput]
    components_skills_games_MathInput[components/skills/games/MathInput] --> utils_soundManager[utils/soundManager]
    components_skills_games_MathInput[components/skills/games/MathInput] --> components_skills_games_useSafeTimeout[components/skills/games/useSafeTimeout]
    components_skills_games_MemoryGame[components/skills/games/MemoryGame] --> components_ui_SafeImage[components/ui/SafeImage]
    components_skills_games_MemoryGame[components/skills/games/MemoryGame] --> constants_gameData[constants/gameData]
    components_skills_games_MemoryGame[components/skills/games/MemoryGame] --> utils_soundManager[utils/soundManager]
    components_skills_games_MemoryGame[components/skills/games/MemoryGame] --> components_skills_games_useSafeTimeout[components/skills/games/useSafeTimeout]
    components_skills_games_PatternsGame[components/skills/games/PatternsGame] --> components_ui_SafeImage[components/ui/SafeImage]
    components_skills_games_PatternsGame[components/skills/games/PatternsGame] --> constants_gameData[constants/gameData]
    components_skills_games_PatternsGame[components/skills/games/PatternsGame] --> utils_soundManager[utils/soundManager]
    components_skills_games_PatternsGame[components/skills/games/PatternsGame] --> i18n_index[i18n/index]
    components_skills_games_PatternsGame[components/skills/games/PatternsGame] --> components_skills_games_useSafeTimeout[components/skills/games/useSafeTimeout]
    components_skills_games_WritingInput[components/skills/games/WritingInput] --> utils_soundManager[utils/soundManager]
    components_skills_games_WritingInput[components/skills/games/WritingInput] --> components_skills_games_useSafeTimeout[components/skills/games/useSafeTimeout]
```

Lecture : `App` dépend de 22 modules, rien ne dépend d'`App` à part `main`. Les feuilles stables
(`constants/*`, `utils/*`, `i18n/index`) ne dépendent d'aucun composant : on peut les tester seules, c'est là que sont
les tests de caractérisation. `electron/main.cjs` charge simplement `dist/index.html`.

Le graphe ne dit pas tout : **la logique est concentrée dans 2 fichiers**. `App.jsx` contient
le chargement/la sauvegarde, le combat (`handleSuccessHit`), la progression, la reconnaissance vocale
et le rendu ; `SkillCard.jsx` contenait les 6 mini-jeux dans un seul composant (complexité 109) : depuis #45, chaque mini-jeu est un composant de `skills/games/` (complexité max. 33). Depuis #55 et #57, la sauvegarde
est dans `hooks/useSave`, profil, thème et stats dans `hooks/useGameState`, et le calcul XP, niveaux et rangs dans
`applyXpAndLevelUp` (fonction pure).

### Où vit l'état

| État                                                  | Où                                           | Persisté ?                                     |
| ----------------------------------------------------- | -------------------------------------------- | ---------------------------------------------- |
| Profil courant, noms, statut parent                   | `hooks/useGameState.js`                      | oui, localStorage                              |
| Compétences (niveau, XP, mob, PV, badges, auras…)     | `App.jsx` `skills`                           | oui, `heroSkills_v23_p{id}`                    |
| Thème, stats d'achievements                           | `hooks/useGameState.js`                      | oui, même clé                                  |
| Cosmétiques (bordure, couleur)                        | `App.jsx`                                    | oui, `borderEffect_p{id}`, `borderColor_p{id}` |
| Langue                                                | `i18n/LanguageProvider.jsx` (contexte React) | oui, `language_v1`                             |
| Combat en cours, PV joueur, UI (drawers, modals)      | `App.jsx` (27 `useState`)                    | non                                            |
| État interne des mini-jeux (cartes, séquences Simon…) | chaque composant de `skills/games/`          | non                                            |
| Cooldown du Phantom                                   | `PhantomEvent.jsx`                           | oui, `phantomEvent_lastSpawn_v1`               |
| Musique en cours, playlist du thème                   | `soundManager.js` (singleton module)         | non                                            |
| Manifestes des thèmes (`theme.json`)                  | `App.jsx` (`loadedThemes`)                   | non                                            |
| Journal d'erreurs (200 dernières)                     | `utils/errorLog.js` (module)                 | non                                            |

### Où sont les I/O

| I/O                                     | Fichiers                                                                                                                                | Remarque                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Stockage (localStorage)                 | `hooks/useSave`, `hooks/useGameState` (via `storage` injecté), `App.jsx` (18 lignes en direct), `PhantomEvent.jsx` (2), `i18n/index.js` | clés et lecture protégée dans `useSave` (DEBT-07 fait) ; accès direct restant dans `App.jsx` (DEBT-08) |
| Audio                                   | `soundManager.js` **uniquement**                                                                                                        | un test échoue si un autre fichier fait `new Audio` (DEBT-09 fait)                                     |
| Micro / reconnaissance vocale           | `App.jsx` (`webkitSpeechRecognition`)                                                                                                   | langue figée `en-US` (DEBT-10)                                                                         |
| Réseau                                  | `utils/bugReport.js` (webhook Discord), `utils/themeLoader.js` (lit `themes/<id>/theme.json`)                                           | `fetch` injectable dans les deux ; police embarquée depuis #49                                         |
| Horloge                                 | `App` reçoit `clock` (date de connexion), `achievementUtils.js`, `PhantomEvent.jsx` (`Date`) + 13 `setTimeout` dans `App.jsx`           | injection partielle (ADR 0003, DEBT-08) ; timers d'`App.jsx` non annulés (DEBT-20)                     |
| Aléatoire                               | 33 × `Math.random` (gameUtils 23, Phantom 3…)                                                                                           | non injecté (DEBT-08) ; `utils/platform.js` fournit déjà `random`                                      |
| Plein écran, `window.location.reload()` | `App.jsx`                                                                                                                               |                                                                                                        |

---

## 2. Registre

Échelles — **Impact** (ce que ça coûte aux joueurs ou à l'équipe) et **Risque** (chance de casser quelque chose en y
touchant) : 1 faible → 3 fort. **Effort** : XS (< 1 h), S (½ j), M (1-2 j), L (3 j et plus).
Priorité : P1 (avant tout refacto) → P3. Statut : `ouvert` / `en cours` / `fait` / `partiel` / `accepté` (on n'y
touchera pas, justifié en §6). Responsable : F = FaelB10, A = Katsu-u (Axel).

Issues : `https://github.com/EpitechBachelorPromo2028/B-ING-300-NCE-3-1-codewash-5/issues/<n>`.

| ID      | Issue | Où                                                               | Problème (smell)                                                                                                                                                                   | Impact | Risque | Effort | Prio | Qui   | Statut                                                                                                                                                            |
| ------- | ----- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | ------ | ---- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DEBT-01 | #13   | `.github/workflows/build-exe.yml`, racine                        | `package-lock.json` absent alors que la CI fait `npm ci` → build CI impossible, installs non reproductibles                                                                        | 3      | 1      | XS     | P1   | F     | **fait** (#2)                                                                                                                                                     |
| DEBT-02 | #14   | projet                                                           | Aucun test, aucune CI sur PR, aucun quality gate                                                                                                                                   | 3      | 1      | M      | P1   | A     | en cours (tests : fait ; CI avec seuils et CodeQL : #51, mais aucun job ne démarre (facturation de l'organisation) → `npm run ci` en local ; `main` non protégée) |
| DEBT-03 | #15   | `gameData.jsx`, `SkillCard.jsx`, `App.jsx`                       | `npm run lint` : **29 erreurs** (21 `react-refresh/only-export-components` dans gameData.jsx, 6 `react-hooks/*` dans SkillCard, 2 dans App) → un gate lint bloquerait tout         | 2      | 1      | S      | P1   | A + F | **fait** (SkillCard 6 → 0 : #45 ; App + gameData 23 → 0 : #52)                                                                                                    |
| DEBT-04 | #16   | `App.jsx`                                                        | God component : 1497 l., ~30 `useState`, mélange persistance, règles de jeu, voix et rendu                                                                                         | 3      | 3      | L      | P2   | A     | en cours (tests : #53 ; `useSave` #55, `useGameState` #57 ; reste combat, voix et rendu)                                                                          |
| DEBT-05 | #17   | `App.jsx` `handleSuccessHit`                                     | Effets de bord (`setStats`, `setTimeout`, sons, `setLootBox`) **dans** l'updater de `setSkills` → non pur, rejoué en StrictMode ; 20 variables `newX` recopiées à la main          | 3      | 3      | M      | P1   | A     | en cours (#57 : calcul XP/niveaux/rangs extrait et utilisé ; effets de bord encore dans l'updater)                                                                |
| DEBT-06 | #18   | `App.jsx` `loadSkills`/`loadTheme`/`loadStats`/`getProfileStats` | Même lecture localStorage + repli `heroSkills_v23` dupliquée 4×, migration de save champ par champ (×15)                                                                           | 3      | 2      | M      | P1   | A     | en cours (#55 ; `loadSkills` encore dans `App.jsx`)                                                                                                               |
| DEBT-07 | #19   | `App.jsx`, `PhantomEvent.jsx`                                    | localStorage appelé en direct (29×), clés éparpillées, pas de version de schéma ; `handleReset` fait `JSON.parse` sans `try` → **save corrompue = crash**                          | 3      | 2      | S      | P1   | A     | **fait** (#55 : sauvegarde dans `useSave`, `JSON.parse` protégé partout, `handleReset` compris)                                                                   |
| DEBT-08 | #20   | partout                                                          | Horloge et aléatoire non injectables (34 `Math.random`, 4 `Date`)                                                                                                                  | 2      | 1      | S      | P1   | A     | en cours (#54 : ADR 0003, injection partielle)                                                                                                                    |
| DEBT-09 | #21   | `SkillCard.jsx`                                                  | `new Audio` en direct, en contournant `soundManager` → volume SFX ignoré, pas mockable                                                                                             | 2      | 1      | S      | P2   | F     | **fait** (#9)                                                                                                                                                     |
| DEBT-10 | #22   | `App.jsx` `startVoiceListener`                                   | Closure périmée sur `battlingSkillId` dans `onend` → l'auto-redémarrage du micro ne se déclenche probablement jamais ; `en-US` en dur                                              | 2      | 2      | S      | P2   | A     | ouvert                                                                                                                                                            |
| DEBT-11 | #23   | `SkillCard.jsx` (complexité **109**)                             | 6 mini-jeux dans un seul composant, 22 hooks, 12 `setTimeout`                                                                                                                      | 3      | 3      | L      | P2   | F     | **fait** (#44 tests, #45 découpage : complexité 109 → 33)                                                                                                         |
| DEBT-12 | #24   | `gameData.jsx` `THEME_CONFIG`, `THEMES_LIST`                     | Seul `minecraft` a des `mobs` ; `spy` utilise le fond `minecraft.png` ; sons et mini-jeux ne suivent pas le thème ; noms Minecraft en dur                                          | 2      | 2      | M      | P2   | A     | en cours (#58 : Fantasy et Space complets sauf les mobs, plus aucune image manquante)                                                                             |
| DEBT-13 | #25   | tous les composants                                              | Textes UI en anglais en dur, aucune couche i18n                                                                                                                                    | 2      | 1      | M      | P2   | F     | **fait** (#11, #46)                                                                                                                                               |
| DEBT-14 | #26   | `modals/BugReportModal.jsx`                                      | Le bouton « bug » n'affiche qu'un message, ne remonte rien                                                                                                                         | 2      | 1      | M      | P2   | F     | **fait** (#10)                                                                                                                                                    |
| DEBT-15 | #27   | `public/`                                                        | **242 Mo** d'assets copiés dans `dist/` ; musiques en WAV (193 Mo, `piano3.wav` 48 Mo) ; `items/book.gif` 12 Mo → démarrage lent                                                   | 3      | 1      | M      | P2   | F     | **fait** (#48 : `dist/` 242 → 33 Mo, écran de chargement)                                                                                                         |
| DEBT-16 | #28   | `ui/GlobalStyles.jsx`                                            | 1302 l. de CSS dans une chaîne JS ; police chargée depuis Google Fonts (hors ligne = police de secours)                                                                            | 1      | 1      | S      | P3   | F     | **fait** (#47 CSS en `.css`, #49 police embarquée)                                                                                                                |
| DEBT-17 | #29   | `drawers/MenuDrawer_old.jsx`                                     | Code mort (231 l.), jamais importé                                                                                                                                                 | 1      | 1      | XS     | P3   | F     | **fait** (#8)                                                                                                                                                     |
| DEBT-18 | #30   | `App.jsx` (`newTier <= 7`)                                       | Le badge **Obsidian** (palier 8, niv. 160) n'est jamais gagné ; la popup de rang affiche toujours l'image `Wood`                                                                   | 2      | 1      | XS     | P2   | A     | **fait** (#56 : badge Obsidian et popup du bon palier, avec test)                                                                                                 |
| DEBT-19 | #31   | `App.jsx` (28 `console.*`)                                       | Erreurs seulement en console : aucun journal exploitable                                                                                                                           | 1      | 1      | S      | P3   | F     | **fait** (#10)                                                                                                                                                    |
| DEBT-20 | #32   | `App.jsx` (13 `setTimeout`), `SkillCard.jsx` (12)                | Timers jamais annulés → setState après démontage, fuites                                                                                                                           | 1      | 2      | S      | P3   | A + F | partiel (SkillCard : #45 ; App.jsx : ouvert)                                                                                                                      |
| DEBT-21 | #33   | `App.jsx`, `gameData.jsx`                                        | Nombres magiques : « boss tous les 20 niveaux » répété, 10 cœurs, délais 2000/4000/6000 ms ; `tierToBadge` duplique `BADGE_TIERS`                                                  | 1      | 1      | S      | P3   | A     | ouvert                                                                                                                                                            |
| DEBT-22 | #34   | `package.json`                                                   | Nom `eliott-rpg-game` v0.0.0 vs « Level Up RPG » vs « CodeWash » ; pas de champ `engines` (Node 20/22)                                                                             | 1      | 1      | XS     | P3   | A     | **fait** (#56 : nom `level-up-rpg` et `engines` ; #63 : titre de la fenêtre)                                                                                      |
| DEBT-23 | #35   | `utils/gameUtils.js` (défi de maths)                             | Soustraction : le second nombre pouvait dépasser le premier → réponse négative pour un enfant                                                                                      | 2      | 1      | XS     | P2   | F     | **fait** (#5)                                                                                                                                                     |
| DEBT-24 | #36   | `utils/soundManager.js`                                          | Chemins des sons UI et mobs un dossier trop profond → **aucun** son d'interface ni de mob ne jouait                                                                                | 3      | 1      | XS     | P1   | F     | **fait** (#4)                                                                                                                                                     |
| DEBT-25 | #37   | `public/assets/sounds/mob/`                                      | 17 mobs sans son de blessure ou de mort                                                                                                                                            | 1      | 1      | S      | P3   | F     | partiel (#7 : repli blessure ↔ mort ; 7 mobs sans aucun fichier)                                                                                                  |
| DEBT-26 | #38   | `gameData.jsx` `READING_WORDS[8]`                                | `CROCODILE` (9 lettres) dans la liste des mots de 8 lettres                                                                                                                        | 1      | 1      | XS     | P3   | F     | **fait** (#6)                                                                                                                                                     |
| DEBT-27 | #39   | `skills/SkillCard.jsx`                                           | Sons de réussite/échec des mini-jeux pointaient vers des fichiers inexistants → Memory, Simon, maths, écriture muets                                                               | 2      | 1      | XS     | P2   | F     | **fait** (#9)                                                                                                                                                     |
| DEBT-28 | #40   | `src/index.css`                                                  | `#root` à 100vh + `body` en `overflow: hidden` : le jeu fait ~1060 px de haut et ne défile pas → sur un écran plus petit, ENCHANTER, le bouton bug et les cœurs sont inaccessibles | 3      | 1      | XS     | P1   | F     | **fait** (#43)                                                                                                                                                    |

### Justification des estimations

Une phrase par item : pourquoi cet impact, ce risque et cet effort.

| ID      | Impact                                                                              | Risque                                                          | Effort                                                                     |
| ------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| DEBT-01 | 3 : sans lockfile, aucune CI ne peut installer les mêmes versions                   | 1 : ajouter un fichier généré ne change aucun code              | XS : `npm install` puis commit                                             |
| DEBT-02 | 3 : sans tests ni gate, chaque refacto peut casser le jeu sans que personne le voie | 1 : on ajoute de l'outillage à côté du code                     | M : runner + premiers tests + workflow + seuils                            |
| DEBT-03 | 2 : bloque un gate lint, sans effet pour le joueur                                  | 1 : corrections locales, vérifiées par le lint lui-même         | S : 29 erreurs, dont 21 réglées par un renommage `.jsx` → `.js`            |
| DEBT-04 | 3 : tout changement de gameplay passe par ce fichier de 1497 lignes                 | 3 : tout l'état du jeu y vit, sans tests au départ              | L : ~30 états à répartir en hooks, après des tests de caractérisation      |
| DEBT-05 | 3 : règle de combat au cœur du jeu, comportement doublé en StrictMode               | 3 : la moindre erreur change les dégâts, l'XP ou le butin       | M : extraire une fonction pure + ses tests                                 |
| DEBT-06 | 3 : une sauvegarde mal relue = progression perdue pour un enfant                    | 2 : on touche au format de sauvegarde, mais il est stable (v23) | M : 4 lectures et 15 migrations à fusionner, à tester avec de vraies saves |
| DEBT-07 | 3 : une save corrompue fait planter le jeu au lancement                             | 2 : 29 appels à remplacer, testables un par un                  | S : un module de stockage + `try`                                          |
| DEBT-08 | 2 : rend les tests de combat non déterministes, pas de bug visible                  | 1 : simple injection de paramètres                              | S : 34 appels, mais un seul point d'injection                              |
| DEBT-09 | 2 : le réglage du volume ne s'appliquait pas aux mini-jeux                          | 1 : 6 appels identiques                                         | S : remplacer par les fonctions existantes de `soundManager`               |
| DEBT-10 | 2 : le joueur doit relancer le micro à la main                                      | 2 : code asynchrone du navigateur, difficile à tester           | S : une ref à la place de la closure                                       |
| DEBT-11 | 3 : tout changement de mini-jeu touche un composant de complexité 109               | 3 : 6 jeux imbriqués, timers partagés                           | L : 6 composants à extraire, chacun avec ses tests                         |
| DEBT-12 | 2 : bloque la mission Themes, un seul thème est complet                             | 2 : les assets et `THEME_CONFIG` sont lus partout               | M : format `theme.json` + migration du thème existant                      |
| DEBT-13 | 2 : le jeu n'existe qu'en anglais                                                   | 1 : remplacement texte par texte, vérifié par tests             | M : ~120 textes dans 10 composants                                         |
| DEBT-14 | 2 : aucun moyen de remonter un bug depuis l'exe (DevTools désactivés)               | 1 : composant isolé                                             | M : formulaire + envoi + tests                                             |
| DEBT-15 | 3 : démarrage lent et exe de 242 Mo pour tous les joueurs                           | 1 : conversion de fichiers, le code ne change presque pas       | M : conversion + chargement paresseux + mesures avant/après                |
| DEBT-16 | 1 : gêne seulement les développeurs (pas d'outillage CSS)                           | 1 : déplacer du CSS sans le modifier                            | S : découper en fichiers `.css` importés                                   |
| DEBT-17 | 1 : du bruit pour qui lit le code                                                   | 1 : le fichier n'est importé nulle part                         | XS : suppression                                                           |
| DEBT-18 | 2 : un badge promis aux meilleurs joueurs est inatteignable                         | 1 : une condition et une image                                  | XS : deux lignes + un test                                                 |
| DEBT-19 | 1 : n'affecte que le support                                                        | 1 : ajout à côté de l'existant                                  | S : journal + branchement au rapport de bug                                |
| DEBT-20 | 1 : avertissements React, pas de bug visible connu                                  | 2 : les timers rythment les animations                          | S : `clearTimeout` dans les nettoyages d'effets                            |
| DEBT-21 | 1 : lisibilité seulement                                                            | 1 : remplacer des valeurs par des constantes                    | S : ~10 constantes                                                         |
| DEBT-22 | 1 : confusion de nom, aucun effet joueur                                            | 1 : métadonnées                                                 | XS : 3 champs de `package.json`                                            |
| DEBT-23 | 2 : un enfant reçoit un calcul faux pour son niveau                                 | 1 : une ligne de tirage aléatoire                               | XS : une ligne + un test sur 500 tirages                                   |
| DEBT-24 | 3 : le jeu était entièrement muet hors musique                                      | 1 : chemins seulement                                           | XS : correction des chemins + test d'existence des fichiers                |
| DEBT-25 | 1 : quelques mobs muets                                                             | 1 : repli entre deux fichiers existants                         | S : le repli est fait ; le reste demande de nouveaux sons                  |
| DEBT-26 | 1 : un mot trop long dans un niveau                                                 | 1 : donnée seulement                                            | XS : retirer le mot + test de longueur                                     |
| DEBT-27 | 2 : aucun retour sonore de réussite ou d'échec dans 4 mini-jeux                     | 1 : appel à deux sons existants                                 | XS : 2 appels                                                              |
| DEBT-28 | 3 : sur un portable, le jeu est injouable (boutons hors écran)                      | 1 : une règle CSS                                               | XS : `overflow-y: auto` sur `#root`                                        |

---

## 3. Métriques

Commandes : [METRICS.md](METRICS.md). Baseline mesurée le 18/11 sur le code reçu (`1b59c4b`), puis le 29/11 sur le `main` final
(`76d1c14`, après la fusion de #41 à #63, Node 24.12). Depuis #50, le code est formaté par Prettier : les tailles finales sont comptées sur le code formaté (plus de lignes pour le même code).

| Métrique                       | Baseline (18/11)                                                                                              | 29/11 (`main` final `76d1c14`)                                                                                                                                       | Outil                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Tests                          | 0                                                                                                             | **187** (18 fichiers)                                                                                                                                                | Vitest                   |
| Couverture de tests            | **0 %**                                                                                                       | **95,8 %** des lignes, 85,6 % des branches, 66,7 % des fonctions (seuils bloquants : 70/85/65/70)                                                                    | `npm run coverage`       |
| Couverture des lignes ajoutées | —                                                                                                             | **100 %** dans les 20 fichiers nouveaux, **94,0 %** dans les fichiers existants (Prettier, #50, a reformaté tous les fichiers : ce sont presque toutes leurs lignes) | `npm run coverage:diff`  |
| Erreurs de lint                | **29**                                                                                                        | **0** (#45 et #52)                                                                                                                                                   | ESLint                   |
| Fonctions de complexité > 10   | 14                                                                                                            | 14                                                                                                                                                                   | ESLint `complexity`      |
| Top complexité                 | `SkillCard` 107 · `loadSkills` 31 · `MenuDrawer` 27 · updater de `handleSuccessHit` 24 · `CosmeticsDrawer` 21 | `SkillCard` **33** · `loadSkills` 31 · `MenuDrawer` 28 · `ChallengeArea` 26 · `App` 24 · updater **16** (#57)                                                        | ESLint `complexity`      |
| Plus gros fichiers             | `App.jsx` 1493, `GlobalStyles.jsx` 1302, `SkillCard.jsx` 778                                                  | `App.jsx` 1825 (formaté), `GlobalStyles.jsx` **12**, `SkillCard.jsx` **390**                                                                                         | `wc -l`                  |
| Bundle JS                      | 392 Ko (111 Ko gzip)                                                                                          | **368 Ko** (112 Ko gzip) + CSS 85 Ko (16 Ko gzip)                                                                                                                    | `vite build`             |
| Taille de `dist/`              | **242 Mo** (dont 193 Mo de WAV)                                                                               | **33 Mo**                                                                                                                                                            | `du -sh`                 |
| `.exe` portable                | 243 Mo (avant #48)                                                                                            | **122 Mo**                                                                                                                                                           | `npm run electron:build` |
| Fichiers d'assets > 1 Mo       | 16                                                                                                            | 5                                                                                                                                                                    | `find public -size +1M`  |
| Duplication                    | **5,99 %** des lignes (9 blocs)                                                                               | **2,49 %** (10 blocs, surtout `auras.css` et les tiroirs)                                                                                                            | `npm run duplication`    |
| Graphe de dépendances          | fait à la main                                                                                                | **généré** (§1)                                                                                                                                                      | `npm run deps:graph`     |

Lecture : les tests sont passés de 0 à 187 et la couverture de 0 à 96 %. Le plus gros nœud de complexité (`SkillCard`, 109) a été découpé, et le jeu pèse 7 fois moins lourd. `App.jsx` reste le plus gros fichier : son découpage est commencé (#55, #57) et la suite est en §6.

---

## 4. Matrice de risque (impact × probabilité que ça casse ou gêne)

|                   | **Probabilité faible**   | **Moyenne**                            | **Forte**                                                                             |
| ----------------- | ------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------- |
| **Impact fort**   | DEBT-04, ~~DEBT-11~~     | DEBT-05, DEBT-06, ~~DEBT-07~~          | ~~DEBT-01~~, DEBT-02, ~~DEBT-15~~, ~~DEBT-24~~, ~~DEBT-28~~                           |
| **Impact moyen**  | DEBT-10                  | DEBT-12, ~~DEBT-18~~                   | ~~DEBT-03~~, DEBT-08, ~~DEBT-09~~, ~~DEBT-13~~, ~~DEBT-14~~, ~~DEBT-23~~, ~~DEBT-27~~ |
| **Impact faible** | ~~DEBT-16~~, ~~DEBT-22~~ | ~~DEBT-19~~, DEBT-20, DEBT-21, DEBT-25 | ~~DEBT-17~~, ~~DEBT-26~~                                                              |

Barré = fait. Lecture : en haut à droite = à traiter d'abord. Un item à fort impact mais rarement déclenché
(DEBT-04, DEBT-11) n'est pas prioritaire tant qu'on ne touche pas au code autour. On le traite quand une mission l'exige.

---

## 5. Plan d'attaque

**Phase A — filet de sécurité** : ✅ DEBT-01, ✅ tests de caractérisation des modules purs et de SkillCard, ✅ DEBT-17.
✅ DEBT-03 (lint à 0, #45 et #52), ✅ tests des flux critiques d'`App.jsx` (#53), CI écrite (#51) mais bloquée par la facturation (DEBT-02).

_Pourquoi d'abord_ : sans CI ni tests, chaque refacto suivant est un pari.

**Phase B — séparer le domaine des I/O (A)**, fusionnée : DEBT-08 (#54) → ✅ DEBT-07 + DEBT-06 (#55) → ✅ DEBT-18 (#56)
→ DEBT-05 + DEBT-04 (#57). Commencée, pas finie : la suite est en §6.

_Pourquoi cet ordre_ : 08 rend 07-05 testables, et 07-05 réduisent `App.jsx` avant de le découper.

**Phase C — points chauds liés aux missions** : ✅ DEBT-28 (#43), ✅ DEBT-11 (#44, #45), ✅ DEBT-16 (#47, #49),
✅ DEBT-15 → Performance (#48), ✅ DEBT-13 → Translation (#11, #46), ✅ DEBT-14 + DEBT-19 → Bug Reporting (#10).
✅ DEBT-12 → Themes (#58), sauf des mobs propres à chaque thème.

**Phase D — finitions** : ✅ DEBT-22 (#56, #63) ; DEBT-10, 20 (partie App.jsx), 21, 25. Ce qui reste ouvert à la fin va en §6.

---

## 6. Dette résiduelle

Ce qui reste à l'équipe suivante : pourquoi ce n'est pas fait, et par où reprendre.
_État au 29/11 sur le `main` final (`76d1c14`)._

| Item    | Issue | Ce qui reste                                                                                                                                                                                   | Pourquoi                                                                                                                   | Pour reprendre                                                                                                                                                                                     |
| ------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DEBT-02 | #14   | La CI (#51 : Prettier, lint bloquant, couverture avec seuils 70/65/85/70, build) et CodeQL existent, mais aucun job GitHub ne démarre. `main` n'est pas protégée.                              | Facturation GitHub Actions de l'organisation bloquée (« recent account payments have failed ») ; droits admin nécessaires. | Débloquer la facturation, ou un runner auto-hébergé enregistré par un admin (`runs-on: self-hosted`), puis protéger `main` (Settings → Branches). En attendant : `npm run ci` avant chaque fusion. |
| DEBT-04 | #16   | `App.jsx` reste le plus gros fichier (~1 800 lignes formatées) : combat, voix et rendu y sont encore.                                                                                          | Découpage commencé tard (`useSave` #55, `useGameState` #57), après les tests de caractérisation (#53).                     | Continuer hook par hook, toujours après un test qui fige le comportement : `useBattle` (combat), `useVoice` (micro), puis le rendu en composants.                                                  |
| DEBT-05 | #17   | `applyXpAndLevelUp` (#57) calcule XP, niveaux et rangs sans effet de bord, mais sons, popups, succès et `setTimeout` partent encore de l'updater de `setSkills`.                               | Les sortir demande de calculer le coup hors de l'updater : gros changement dans `handleSuccessHit`.                        | Calculer le résultat du coup avant `setSkills`, jouer les effets après. Les tests de caractérisation (#53) couvrent ce flux.                                                                       |
| DEBT-06 | #18   | `loadSkills` (complexité 31, 15 migrations de champs) est encore dans `App.jsx`.                                                                                                               | Priorité donnée à la sauvegarde corrompue (DEBT-07, réglée dans #55).                                                      | Le déplacer dans `useSave.js` avec des tests sur de vraies sauvegardes v23.                                                                                                                        |
| DEBT-08 | #20   | Injection partielle (ADR 0003) : une vingtaine d'accès directs à `localStorage` dans `App.jsx`, `Math.random` dans `gameUtils.js`.                                                             | Fait pour la date de connexion seulement ; le reste suivra le découpage d'`App.jsx`.                                       | Passer `storage` et `random` (déjà dans `utils/platform.js`) aux hooks et à `gameUtils`.                                                                                                           |
| DEBT-10 | #22   | Le micro ne redémarre pas seul après une phrase ; langue `en-US` en dur.                                                                                                                       | Demande des tests avec un vrai micro (Web Speech) ; non prioritaire.                                                       | Lire `battlingSkillId` dans une ref, et prendre la langue de la reconnaissance dans `i18n`.                                                                                                        |
| DEBT-12 | #24   | Les thèmes changent fond, logo, dos de carte et musique (#58), pas les mobs ni les mini-jeux. Noms des thèmes et des compétences en anglais, en dur. Un thème se déclare à 3 endroits du code. | Pas d'images de mobs propres à chaque thème.                                                                               | Dans `mobFor` (`SkillCard.jsx`), lire les mobs du thème avant `HOSTILE_MOBS` et ajouter les images ; générer `THEMES_LIST` depuis les `theme.json`. Guide : `HOW_TO_ADD_A_THEME.md`.               |
| DEBT-20 | #32   | Les `setTimeout` d'`App.jsx` ne sont pas annulés au démontage.                                                                                                                                 | Réglé dans `SkillCard` (#45, `useSafeTimeout`), pas encore dans `App.jsx`.                                                 | Réutiliser `useSafeTimeout` (`components/skills/games/`) dans `App.jsx`.                                                                                                                           |
| DEBT-21 | #33   | Nombres magiques (boss tous les 20 niveaux, 10 cœurs, délais).                                                                                                                                 | Priorité basse (P3), aucun bug visible.                                                                                    | Constantes nommées dans `constants/`, à faire pendant le découpage d'`App.jsx`.                                                                                                                    |
| DEBT-25 | #37   | 7 mobs n'ont aucun son (Bogged, Breeze, Parched, Herobrine, Witch, Warden, Creaking).                                                                                                          | Il faut de nouveaux fichiers son, avec une licence utilisable.                                                             | Ajouter `hurt.mp3` / `death.mp3` dans `public/assets/sounds/mob/<mob>/` ; le test de `soundManager` liste ces mobs.                                                                                |

**Limites connues, acceptées :**

- L'URL du webhook de rapport de bug est lisible dans le build (ADR 0001) : en cas de spam, supprimer et recréer le webhook.
- La reconnaissance vocale demande internet (service Google du navigateur).
- Au « Retry » du Simon, la première séquence garde le tempo de la partie précédente (comportement d'origine, gardé dans #45).
- Il reste 2,49 % de code dupliqué, surtout dans `styles/auras.css` et les tiroirs (`npm run duplication`).
