# Dscalpeur 📦

Un bot Discord expert pour suivre l'évolution des prix de produits sur différents sites e-commerce.

## Fonctionnalités

*   **Suivi Multi-Sites** : Supporte la plupart des sites e-commerce via une approche hybride (Cheerio + Puppeteer).
*   **Recherche Intelligente** : Intégration de l'API Serper pour trouver les meilleurs prix.
*   **Tableaux de Bord Privés** : Chaque utilisateur dispose de son propre salon de suivi.
*   **Visualisation** : Graphiques d'historique de prix générés directement dans Discord.
*   **Alertes Temps Réel** : Notifications lors de baisses de prix ou retours en stock.

## Pré-requis

*   Node.js (v18+)
*   Un token de bot Discord
*   Une clé API Serper (pour la recherche Google)

## Installation

1.  Cloner le dépôt :
    ```bash
    git clone https://github.com/votre-username/Dscalpeur.git
    cd Dscalpeur
    ```

2.  Installer les dépendances :
    ```bash
    npm install
    ```

3.  Configurer l'environnement :
    *   Copier le fichier d'exemple : `cp .env.example .env`
    *   Remplir les variables dans `.env` (DISCORD_TOKEN, SERPER_API_KEY, etc.)

## Développement

Pour lancer le bot en mode développement avec rechargement automatique (hot-reload) :

```bash
npm run dev
```

## Production

1.  Compiler le TypeScript en JavaScript :
    ```bash
    npm run build
    ```

2.  Lancer le bot :
    ```bash
    npm start
    ```

## Architecture

*   **src/services/** : Contient la logique métier (Discord, Scraper, Database, Chart).
*   **src/core/** : Interfaces et types partagés.
*   **data/** : Stockage de la base de données SQLite.

## Licence

Distribué sous la licence MIT. Voir `LICENSE` pour plus d'informations.
