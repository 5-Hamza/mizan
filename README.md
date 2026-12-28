# Mizan

Gestion de stock dans le navigateur, avec un calcul optionnel de la zakat sur la valeur de l’inventaire. Les produits, les mouvements et les réglages restent dans une base **SQLite locale**. Aucun serveur ni compte n’est nécessaire.

## Lancer le projet

```bash
npm install
npm run dev
```

Le serveur de développement écoute sur [http://127.0.0.1:4731](http://127.0.0.1:4731).

```bash
npm test        # calculs, validation, filtres, import JSON
npm run lint
npm run build
npm run preview
```

## Utiliser l’inventaire

- **Nouveau produit** : nom, catégorie, quantité, prix unitaire, date d’ajout, seuil d’alerte (optionnel).
- **Modifier** ou **Supprimer** une ligne. La suppression demande une confirmation et conserve l’historique.
- **Mouvement** : entrée ou sortie, avec une note. Une sortie ne peut pas dépasser le stock.
- Recherche, filtre (catégorie, rupture, sous le seuil) et tri des colonnes.
- Le pied du tableau indique le nombre de produits affichés, la quantité et la valeur. Les cartes du haut portent sur **tout** le stock.
- Un produit est signalé quand sa quantité est inférieure ou égale à son seuil. Un seuil vide désactive l’alerte. Un seuil à 0 n’alerte qu’en rupture.
- **Charger un inventaire d’exemple** apparaît quand la liste est vide.

## Base locale

[sql.js](https://github.com/sql-js/sql.js) embarque SQLite compilé en WebAssembly. Au démarrage, l’application ouvre le fichier enregistré dans **IndexedDB** (`base mizan`, magasin `sqlite`, clé `main`). S’il n’existe pas, le schéma de `src/db/schema.sql` est créé : `products`, `movements`, `settings`.

Chaque ajout, modification ou suppression est écrit dans cette base puis recopié dans IndexedDB. Recharger la page retrouve donc les données, **dans le même navigateur**. Un autre navigateur, ou la navigation privée, a son propre inventaire.

Si IndexedDB est bloqué, un message l’indique : l’inventaire reste utilisable jusqu’au rechargement.

### Export et import

Dans **Données locales** :

- **Exporter JSON** : produits, mouvements et réglages de zakat (format `mizan-stock`, version 1).
- **Exporter la base (.db)** : le fichier SQLite lui-même.
- **Importer** : remplace tout l’inventaire local après confirmation.
- **Réinitialiser** : efface la base de ce navigateur.

## Zakat

Le calcul est **désactivé** par défaut. Activez **Calculer la zakat** dans la carte dédiée.

- Taux par défaut : **2,5 %** (modifiable, de 0 à 100).
- Nisab par défaut : **6 000 €** (montant minimal imposable, à ajuster). À titre indicatif, le nisab correspond souvent à la valeur de 85 g d’or ou de 595 g d’argent.
- Si la valeur du stock est **inférieure** au nisab : « Le Nisab n'est pas atteint, aucune Zakat n'est due. »
- Sinon : `zakat = valeur du stock × taux`, arrondie au centime. Le seuil est inclusif : à égalité avec le nisab, la zakat est due.
- Le calcul porte sur l’ensemble du stock, pas sur les lignes filtrées à l’écran.

Les réglages sont enregistrés dans la table `settings` (`zakat_enabled`, `zakat_rate`, `nisab_threshold`) dès que vous quittez un champ ou que vous actionnez l’interrupteur.

C’est un calcul indicatif. Il ne remplace pas l’avis d’une personne compétente.

## Application mobile

Mizan est une application web installable. Sur un téléphone :

- la navigation est en bas de l’écran : Inventaire, Mouvements, Zakat, Plus ;
- la liste des produits reste en tableau (défilement horizontal sur petit écran) ;
- **Plus** regroupe le thème, l’export, l’import et la réinitialisation.

Pour l’installer : dans Chrome ou Edge, « Installer l’application » ; dans Safari, Partager puis « Sur l’écran d’accueil ». L’application s’ouvre ensuite sans la barre du navigateur. Le service worker conserve l’interface pour un usage hors ligne. Les données restent dans la base locale de cet appareil.

Sur un grand écran, la barre latérale et le tableau restent en place.

## Thème

Le bouton **Thème clair / Thème sombre** mémorise le choix dans ce navigateur. Sans choix, c’est la préférence du système.

## Structure

```
src/
├── components/ui/          Bouton, champ, liste, modale, carte, tableau, interrupteur
├── components/products/    Liste, fiche, ligne, filtres, mouvement
├── components/stock/       Récapitulatif, alertes, historique
├── components/zakat/       Calcul de la zakat
├── db/                     Schéma, ouverture SQLite, dépôts, import/export
├── hooks/                  Produits, totaux, zakat, thème
├── types/
└── utils/                  Calculs purs, formatage, validation
```

Les calculs de total et de zakat sont des fonctions pures, couvertes par Vitest. L’accès à la base passe par `src/db/repositories/`.
