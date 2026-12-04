# Références officielles d’obtention / Official acquisition references

**FR.** Ce dossier sert à la maintenance ; l’application publique ne le charge pas. Le [fichier de références](acquisition-sources.json) épingle les adaptateurs officiels pour fabrication, butin, étapes de quête et échanges voyageur au commit Unity/serveur `2b54b028216a4b479997bfbbf9c2b66edec2551c`. Il contient seulement des liens reconstruisibles et leurs empreintes Git, sans recettes, tables, assets ni données de joueurs. Les quatre références décrivent des structures de données : **la présence d’un lien ne prouve pas l’obtention**, et ne change aucun niveau de preuve dans le tracker. Pour un cas non résolu, remonter de l’identifiant d’objet à la relation d’obtention, vérifier les prérequis, puis documenter séparément la disponibilité par monde. Ne pas déduire une source de son nom.

**EN.** Maintainer-only tooling, not loaded by the public UI. The [reference file](acquisition-sources.json) pins official authoring adapters for crafting, loot, quest stages and traveler trades at Unity/server commit `2b54b028216a4b479997bfbbf9c2b66edec2551c`. It contains pointers and Git blob hashes only; no recipes, tables, assets or player data. These are structural sources: **a pointer does not demonstrate obtainability**, and this change upgrades no evidence labels. For an unresolved unlock, trace its canonical ID to the acquisition relation, check prerequisites and record world-specific availability separately. Never infer a route from a name.

```sh
node provenance/acquisition-sources.cjs list
node --test provenance/acquisition-sources.test.cjs
# Avec une copie du catalogue de sources : / With a source-catalogue copy:
node provenance/acquisition-sources.cjs verify /path/to/sources.json
```

FR : cette commande de vérification contrôle la projection ; elle ne lit pas les données du jeu et n’accède à aucun service. Le catalogue et les sauvegardes visibles restent inchangés.  
EN: the verification command checks the projection only. It reads no game data and accesses no service. The live catalogue and existing saves remain unchanged.
