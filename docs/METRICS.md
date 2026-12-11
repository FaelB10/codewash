# Métriques — comment les reproduire

Toutes les mesures se lancent depuis la racine du repo, après `npm install`.
Les valeurs de référence (baseline) sont dans [DEBT.md](DEBT.md#3-métriques-baseline).
Après chaque gros refacto : relancer, ajouter une colonne « après » dans DEBT.md.

| Mesure                         | Outil                                 | Commande                                                                                                          |
| ------------------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Taille des fichiers            | `wc` (Git Bash)                       | `find src electron -type f -name '*.js*' \| xargs wc -l \| sort -n`                                               |
| Poids des assets               | `du`                                  | `du -sh public && find public -type f -size +1M -exec du -h {} + \| sort -rh`                                     |
| Erreurs de lint                | ESLint (déjà dans le projet)          | `npx eslint .`                                                                                                    |
| Complexité cyclomatique        | ESLint, règle `complexity`            | `npx eslint src --rule '{"complexity":["warn",10]}'` (liste les fonctions > 10)                                   |
| Couverture de tests            | Vitest + `@vitest/coverage-v8`        | `npm run coverage`                                                                                                |
| Couverture des lignes ajoutées | script maison + rapport de couverture | `npm run coverage` puis `npm run coverage:diff` (lignes ajoutées depuis `1b59c4b`, fichiers nouveaux / existants) |
| Duplication                    | jscpd (devDependency)                 | `npm run duplication` (fichiers de test exclus)                                                                   |
| Graphe de dépendances          | script maison, sans dépendance        | `npm run deps:graph` (affiche un diagramme Mermaid à coller dans DEBT.md §1)                                      |
| Taille du bundle               | Vite                                  | `npm run build` (affiche la taille de `dist/assets/*.js`)                                                         |

Pourquoi ces outils : ESLint est déjà installé (aucune dépendance en plus pour la complexité),
jscpd est le standard JS pour la duplication, Vitest est natif à Vite. Le graphe de dépendances est produit par
`scripts/deps-graph.mjs` (lit les imports relatifs de `src/`) : madge demandait Graphviz pour l'image, pour le même résultat.
