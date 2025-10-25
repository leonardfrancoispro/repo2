````md
# RÈGLES STRUCTURELLES INCONTOURNABLES

## Objectif
Ce fichier définit les règles strictes et non contournables que tout agent IA (Copilot, GPT, etc.) doit lire et appliquer avant toute génération de code dans ce projet.  
Aucune instruction ou initiative ne doit ignorer, réécrire ou contourner ces règles.  
Ce document fait office de source d’autorité absolue.

---

## Architecture du projet

project/  
├── package.json  
├── .gitignore  
├── README_PROJECT_RULES.md  ← ce fichier  
│  
├── app/                      ← Front-end (React + Vite)  
│   ├── content/              ← Composants/pages métiers (sans sous-dossiers)  
│   └── layout/               ← Structure UI globale (header + side menu uniquement)  
│  
├── mcp/                      ← MCP Server (backend)  
│   ├── index.ts              ← Point d’entrée unique du serveur  
│   └── mcp-tools.ts          ← Fichier unique contenant TOUS les tools MCP  
│  
├── prisma/                   ← Base de données et Prisma client  
│   ├── schema.prisma         ← Unique fichier modèle autorisé  
│   ├── client.ts             ← PrismaClient exporté  
│   └── generated/ (auto)     ← Code généré par Prisma (ne pas modifier)  
│  
├── lib/                      ← Helpers + logique transversale  
│   └── domain.ts             ← Fichier unique pour helpers et types métiers spécifiques  
│
└── scripts/ (optionnel)      ← Scripts internes temporaires  
    └── test/                 ← Scripts de test manuels (temporaire, à supprimer après exécution)

---

## Règles générales

- Ce fichier est lu et appliqué avant toute génération IA.  
- Aucune action ou génération ne doit modifier ou contourner cette structure.

### Règles structurelles
- Aucun nouveau dossier ne peut être créé sans instruction explicite.  
- Aucun nouveau workspace ne peut être ajouté.  
- Aucun fichier ne peut être ajouté dans `lib/` à part `domain.ts`.  
- Aucun fichier généré ne doit dépasser le périmètre défini ici.  
- Interdiction de renommer, déplacer ou supprimer les dossiers listés.

### MCP — Intégration réseau et outils
- Toute intégration future qui inclut des appels réseau vers le serveur MCP doit obligatoirement réutiliser le fichier unique `mcp/mcp-tools.ts`.  
- Interdiction stricte de créer de nouveaux fichiers ou dossiers pour gérer des appels réseau MCP.  
- Tous les tools MCP (Variable, Page, Event, Journey, etc.) doivent être regroupés et maintenus dans `mcp/mcp-tools.ts`.  
- Avant toute création de nouveau tool, vérifier s’il n’existe pas déjà dans `mcp/mcp-tools.ts`.  
- L’enregistrement des tools dans le provider se fait via `mcp/index.ts`.

Exemples :
```ts
// Correct — ajout dans mcp/mcp-tools.ts
provider.tool('page.create', pageCreateSchema, pageCreateHandler);

// Incorrect — création dans un fichier tools séparé
// mcp/page-tools.ts → INTERDIT
````

### Gestion des dépendances

* Toujours réutiliser le `package.json` situé à la racine du projet.
* Interdiction stricte de créer ou utiliser un second `package.json` ailleurs dans le projet.
* Tout ajout de dépendance doit passer par ce `package.json` racine.

---

## Détail par dossier

### app/

* Contient uniquement le code du front (React + Vite).
* Pas de logique métier lourde ici.
* Tous les appels réseau se font exclusivement via `services.mcp.ts`, qui utilise le MCP (fichier placé dans `app/` à ta convenance, sans créer de nouveaux dossiers).
* Pas de helpers ici. Pas de définition de types.

Sous-règles UI :

* Tous les composants et contenus d’interface doivent être créés dans `app/content/`.
* Interdiction de créer des sous-dossiers dans `app/content/`. Tous les composants restent au niveau direct de `app/content/`.
* Le header et le side-menu sont les seuls éléments autorisés dans `app/layout/`.
* Toute autre interface doit être créée exclusivement au niveau `app/content/`.

### mcp/

* Contient uniquement le serveur MCP.
* `index.ts` est le point d’entrée unique du serveur (enregistrement des tools).
* `mcp-tools.ts` regroupe tous les tools MCP du projet (Variable, Page, Event, Journey, etc.).
* Aucun autre fichier ou sous-dossier n’est autorisé dans `mcp/` sans instruction explicite.
* Toute modification, création, suppression ou évolution d’un tool MCP doit obligatoirement avoir lieu dans `mcp/mcp-tools.ts`.
* Interdiction de créer de nouveaux fichiers tools ou d’enregistrer des tools ailleurs dans le projet.

### prisma/

* Source unique de vérité pour les types de données.
* `schema.prisma` contient l’ensemble des modèles. Un seul fichier `schema.prisma` est autorisé. Aucun sous-dossier n’est accepté.
* Les types sont automatiquement générés via `prisma generate`.
* `client.ts` exporte une instance unique de `PrismaClient` pour tout le projet.
* Le dossier `generated/` (créé automatiquement par Prisma) ne doit jamais être modifié manuellement.

Règle stricte types :

* Aucun type ne doit être redéfini manuellement dans `types/` ou ailleurs.
* Tous les types doivent être importés directement depuis `@project/prisma`.

Exemple :

```ts
import { prisma, Variable } from '@project/prisma'
```

### lib/

* Contient uniquement des helpers et fonctions utilitaires métiers.
* `domain.ts` est le seul fichier autorisé dans ce dossier.
* Aucun sous-dossier ou fichier supplémentaire n’est autorisé.
* Les types définis ici doivent uniquement enrichir ceux de Prisma (jamais les remplacer).

Exemple :

```ts
import { Variable } from '@project/prisma'
export type VariableWithComputed = Variable & { computedLabel: string }
```

### scripts/ (optionnel)

* Utilisé uniquement pour des scripts internes temporaires ou des outils d’aide au développement.
* Sous-dossier autorisé : `test/` → pour scripts de test manuels et temporaires uniquement.

Types de scripts autorisés :

* Setup ou bootstrap (setup.ts, seed-db.ts)
* Tests manuels (test-*.ts)
* Nettoyage / maintenance (cleanup.ts)
* Vérification de structure (check-structure.ts)

Règles strictes :

* Tous les scripts de test doivent être créés dans `scripts/test/`.
* Ces scripts doivent être supprimés impérativement après chaque exécution.
* Aucun autre sous-dossier dans `scripts/` n’est autorisé.
* Aucun script de test ne doit persister dans le repo.

---

## Imports autorisés

Uniquement ces schémas d’import sont acceptés :

```ts
// Helper métier
import { validateVariable } from '@project/lib'

// Types & client Prisma
import { prisma, Variable } from '@project/prisma'

// Composants internes (dans app/)
import VariablesPage from './content/VariablesPage'
```

Interdiction d’importer directement depuis `node_modules/.prisma`, des chemins internes non documentés, ou des fichiers en dehors de cette structure.

---

## Gestion des types

* Tous les types doivent découler exclusivement de Prisma.
* Aucun dossier `types/` ne doit exister dans le projet.
* Interdiction de redéfinir les modèles Prisma.
* Les enrichissements de types se font uniquement dans `lib/domain.ts`.

---

## Bonnes pratiques IA

Avant toute génération de code, l’agent doit impérativement :

1. Lire intégralement `README_PROJECT_RULES.md`.
2. Vérifier si l’élément à créer (tool, fonction, package, composant) existe déjà.
3. Réutiliser l’existant :

   * `mcp/mcp-tools.ts` pour les appels MCP et la centralisation des tools,
   * `package.json` racine pour toute dépendance,
   * `app/content/` pour toute interface (sans sous-dossiers),
   * `app/layout/` uniquement pour header et side menu.
4. Ne créer aucun nouveau fichier ou sous-structure qui duplique ou contourne ce qui existe.
5. En cas de besoin d’évolution structurelle, demander une validation explicite avant toute modification.
6. Respecter strictement les conventions de nommage et les chemins listés dans ce document.

Toute génération qui ne respecte pas ces règles est considérée comme incorrecte et doit être rejetée.

---

## Renforcement possible

* Hook Git `pre-commit` pour bloquer toute création/modification en dehors de la structure autorisée.
* Custom instruction Copilot pour forcer la lecture automatique de ce README.
* Scripts de vérification dans `scripts/check-structure.ts`.
* Règle automatique pour supprimer tous les fichiers présents dans `scripts/test/` après exécution.
* Règle de lint interne pour empêcher la création de nouveaux fichiers tools MCP hors `mcp/mcp-tools.ts`.

---

## Instruction technique — Log de lecture

Si tu lis bien ce fichier `README_PROJECT_RULES.md`, tu dois automatiquement commencer ta première réponse par la ligne suivante, sans exception :


[RULES OK] ✅ Le fichier de règles a bien été lu.

---


