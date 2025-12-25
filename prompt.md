# Prompt : Création d'un Bot Discord de Suivi de Prix (Dscalpeur)

Tu es un expert en développement de bots Discord avec Node.js et TypeScript. Ta tâche est de concevoir et coder un bot nommé "Dscalpeur" capable de comparer et suivre l'évolution des prix de produits sur différents sites e-commerce.

## 1. Rationale & Argumentation Technique (Pourquoi ces choix ?)
- **TypeScript** : Pour la robustesse du code, l'autocomplétion des types de `discord.js` et une meilleure maintenance à long terme.
- **Serper API** : Choisi pour sa rapidité et sa précision à simuler des recherches Google Shopping/Search, évitant ainsi de devoir coder des scrapers spécifiques pour chaque moteur de recherche.
- **Approche Hybride (Cheerio/Puppeteer)** : 
    - `Cheerio` pour la rapidité sur les sites statiques.
    - `Puppeteer` pour les sites modernes (React/Next.js) qui nécessitent l'exécution du JavaScript pour afficher le prix.
- **SQLite** : Base de données relationnelle légère, sans serveur, idéale pour stocker des séries temporelles de prix et des relations simples entre utilisateurs et produits.
- **Chart.js** : Pour transformer des données textuelles froides en une visualisation engageante directement dans Discord.

## 2. Stack Technique
- **Langage** : TypeScript.
- **Framework Discord** : `discord.js` (latest | npm install discord.js).
- **Recherche Web** : API `Serper`.
- **Scraping** : `Puppeteer` & `Cheerio`.
- **Base de Données** : `better-sqlite3`.
- **Planification** : `node-cron`.
- **Visualisation** : `chartjs-node-canvas`.

## 3. Workflow Complet des Fonctionnalités

### Étape 1 : Déclenchement et Recherche
1. L'utilisateur tape `/track`.
2. **Gestion de l'Espace Privé** :
    - Le bot vérifie si l'utilisateur possède déjà un salon privé de suivi (ex: `📦-suivi-pseudo`).
    - **Si non** : Le bot crée une catégorie "DSCALPEUR" (si inexistante) et un salon textuel privé accessible uniquement par l'utilisateur et les admins.
    - **Si oui** : Le bot utilise ce salon existant.
3. Un **Modal** s'ouvre demandant le nom du produit et un seuil d'alerte optionnel.
4. **Logique Multi-Utilisateur (Déduplication Optimisée)** :
    - Le bot vérifie si ce produit est déjà suivi dans la table `TrackedProduct` (par URL).
    - **Si oui** : Il ne relance pas de scraping initial. Il crée simplement un nouvel abonnement (`UserSubscription`) pour l'utilisateur, ce qui générera un Dashboard dans son salon privé, synchronisé avec les données existantes.
    - **Si non** : Il procède à la recherche Serper, crée le `TrackedProduct` et initialise le premier abonnement.

### Étape 2 : Initialisation du Suivi Multi-Sites
1. Le bot crée un **Dashboard de Suivi** unique dans le salon privé de l'utilisateur.
2. Ce message (Embed) récapitule tous les sites trouvés.
3. Toutes ces sources sont enregistrées dans `TrackedItems` (liées au `TrackedProduct`).
4. **Gestion des Alertes** : Une entrée est créée dans la table `Alerts` pour l'utilisateur.

### Étape 3 : Boucle de Surveillance et Mise à Jour (Pub/Sub)
1. Toutes les X heures, le bot parcourt la table unique `TrackedProduct`.
2. Il scrape chaque URL **une seule fois**.
3. **Broadcast (Diffusion)** :
    - Si le prix ou le stock change, le bot récupère tous les abonnements (`UserSubscription`) liés à ce produit.
    - Il met à jour **tous les Dashboards** (messages) dans les différents salons privés des utilisateurs abonnés.
    - Il vérifie les alertes individuelles de chaque utilisateur et envoie une **notification (ping)** dans leur salon privé si nécessaire.

## 4. Système de Salon Privé & Interactions (User Workspace)

### A. Concept "Conciergerie"
Chaque utilisateur dispose d'un **salon textuel dédié** (ex: `📦-suivi-pseudo`) créé automatiquement lors de son premier `/track`.
- **Confidentialité** : Visible uniquement par l'utilisateur et les administrateurs (via `PermissionOverwrites`).
- **Organisation** : Ce salon agit comme un tableau de bord personnel, l'utilisateur peut faire des commandes dedans, par exemple `/list` afin de gérer tout ce qu'il suit.
- **Personnalisation** : L'utilisateur a toutes les permissions dans ce salons, il peut octroyer la vue de celui-ci à d'autres utilisateurs, renommer, et modifier le salon. Mais pas le supprimer.

### B. Structure du Dashboard (Message Embed)
Chaque produit suivi correspond à **un message unique** dans ce salon. Ce message est mis à jour en temps réel (Edit).
- **Titre** : Nom du produit (personnalisable).
- **Corps** :
    - Prix Actuel vs Prix de Départ.
    - État du Stock (En Stock / Rupture).
    - Graphique ASCII ou Image (Chart.js) de l'historique.
    - Liste des sites surveillés pour ce produit.
- **Footer** : "Dernière mise à jour : [Date]".

### C. Boutons d'Action (Interactivité)
Sous chaque Embed, une ligne de boutons (MessageComponent) permet de gérer le suivi sans taper de commande :
1.  `🔔 Modifier Seuil` : Ouvre un Modal pour changer le prix d'alerte.
2.  `⏸️ Pause` / `▶️ Reprendre` : Suspend temporairement les notifications pour ce produit.
3.  `🗑️ Supprimer` : Arrête le suivi et supprime le message du salon.
4.  `🔗 Voir l'offre` : Lien(s) vers le(s) site(s) marchand(s).

### D. Notifications & Alertes
Lorsqu'une alerte se déclenche (Prix < Seuil ou Retour en Stock) :
- Le bot envoie un **nouveau message** dans le salon privé dédié de l'utilisateur.
- Ce message **mentionne** l'utilisateur (`@User`) pour le notifier (Push).
- Il contient un lien "Jump to Message" pour remonter vers le Dashboard du produit concerné.

## 5. Commandes du Bot
- **`/track`** : Ouvre un modal pour rechercher un produit et lancer le suivi multi-sites automatique.
- **`/settings`** : Permet de configurer le salon de suivi, le salon des alertes et le rôle administrateur.
- **`/list`** : Affiche la liste des suivis de l'utilisateur avec des options de gestion (pause, suppression, modification du seuil).
- **`/help`** : Affiche la liste des commandes et le fonctionnement du bot.

## 6. Schéma de Base de Données (SQLite)
- **Table `Settings`** :
    - `guildId` : ID du serveur Discord (Primary Key).
    - `alertChannelId` : ID du salon pour les logs d'administration ou alertes globales (Optionnel).
    - `categoryId` : ID de la catégorie Discord "DSCALPEUR" où sont créés les salons privés.
    - `adminRoleId` : (Optionnel) Rôle autorisé à configurer le bot.

- **Table `UserChannels`** (Nouveau) :
    - `userId` : ID de l'utilisateur.
    - `guildId` : ID du serveur.
    - `channelId` : ID du salon privé dédié à cet utilisateur.

- **Table `TrackedProduct`** (Source Unique de Vérité) :
    - `id` : UUID.
    - `url` : URL unique du produit (Clé d'unicité).
    - `siteName` : Nom du marchand.
    - `lastPrice` : Dernier prix connu.
    - `isStocked` : Boolean.
    - `lastScrapedAt` : Timestamp.

- **Table `UserSubscription`** (Lien Utilisateur <-> Produit) :
    - `id` : UUID.
    - `userId` : ID de l'utilisateur abonné.
    - `guildId` : ID du serveur.
    - `productId` : (FK vers TrackedProduct).
    - `channelId` : ID du salon privé de l'utilisateur.
    - `messageId` : ID du message Dashboard à mettre à jour.
    - `searchQuery` : Nom donné au produit par cet utilisateur.

- **Table `PriceHistory`** :
    - `id`
    - `productId` (FK vers TrackedProduct)
    - `price`
    - `timestamp`

- **Table `Alerts`** :
    - `id` : UUID.
    - `subscriptionId` : (FK vers UserSubscription) L'alerte est liée à l'abonnement de l'utilisateur.
    - `threshold` : Le prix cible.
    - `type` : 'BELOW' ou 'STOCK'.

## 7. Instructions de Développement & Architecture

### A. Architecture Logicielle (Design Patterns)
- **Service-Oriented Architecture (SOA)** : Le bot doit être découpé en services indépendants.
    - `DiscordService` : Gestion des interactions, modals et embeds.
    - `ScraperService` : Orchestrateur du scraping (choisit entre Cheerio et Puppeteer).
    - `ProviderService` : Contient les "Strategies" par site (sélecteurs CSS, nettoyage des prix).
    - `DatabaseService` : Couche d'abstraction pour SQLite (Better-SQLite3).
    - `ChartService` : Génération des graphiques via Chart.js.
- **Strategy Pattern** : Implémente une interface `IPriceProvider` pour chaque site marchand. Cela permet d'ajouter un nouveau site (ex: Boulanger) simplement en créant une nouvelle classe sans toucher au reste du code.

### B. Stratégie de Scraping & Résilience
- **Approche "Failover"** : Tente d'abord un fetch HTTP simple + Cheerio (rapide, léger). Si le prix n'est pas trouvé (site dynamique), bascule sur Puppeteer en mode `headless: "new"`.
- **Anti-Bot & Discrétion** : Utilise des headers réalistes (User-Agent rotatifs) et gère les timeouts proprement.
- **Support Proxy (Optionnel)** : Prévois une configuration pour utiliser un service de proxy rotatif. Cette fonctionnalité doit être **désactivée par défaut** dans le `.env`.
- **Normalisation des Données** : Les prix récupérés sont souvent des strings ("129,99 €"). Crée une fonction utilitaire robuste pour convertir n'importe quel format en `Number` (float) avant insertion en DB.

### C. Monétisation & Liens (Optionnel)
- **Affiliation** : Implémente un système de formatage d'URL capable d'injecter des tags partenaires (ex: `?tag=monid-21` pour Amazon). Cette fonctionnalité doit être **désactivée par défaut** et configurable via le fichier de config ou `.env`.

### D. Optimisation de la Base de Données
- **Transactions** : Utilise les transactions pour les mises à jour groupées (Step 3) afin de garantir l'intégrité des données entre `TrackedItems` et `PriceHistory`.
- **Nettoyage** : Prévois une logique pour supprimer l'historique trop vieux (ex: plus de 6 mois) si la DB devient trop lourde.

### E. Expérience Utilisateur (UX) sur Discord
- **Feedback Visuel** : Pendant la recherche Serper (qui peut prendre 2-3s), utilise un message "Le bot réfléchit..." ou un état "Typing" pour rassurer l'utilisateur.
- **Embeds Dynamiques** : Utilise des couleurs d'Embed significatives (Vert si le prix baisse, Rouge s'il monte, Gris pour l'initialisation).
- **Graphiques** : Configure Chart.js pour un rendu "Dark Mode" (fond transparent ou sombre, texte blanc) afin qu'il s'intègre parfaitement à l'interface Discord.

### F. Règles Métier & Validation
- **Auto-Configuration** : Le bot doit être capable de créer ses propres catégories et salons. Il faut s'assurer qu'il a les permissions `MANAGE_CHANNELS` et `MANAGE_ROLES`.
- **Limite Discord** : Discord limite à 500 salons par serveur. Le bot doit gérer cette erreur proprement (ex: en demandant de supprimer des vieux salons).
- **Intégrité des Alertes** : Une alerte ne peut exister que si elle est rattachée à un `UserSubscription` actif.

### G. Ordre d'Implémentation Recommandé
1. **Infrastructure & DB** : Setup TypeScript, configuration `.env` et initialisation du schéma SQLite complet (incluant les tables `Settings`, `Alerts` et `Tracking`).
2. **Core Scraping & Providers** : Création du `ScraperService` et du premier `IPriceProvider` (ex: Amazon). Implémentation de la normalisation des prix et de la détection de stock.
3. **Configuration & Recherche** : Implémentation de la commande `/settings` (canaux) puis de la commande `/track` (Modal + API Serper + Filtrage strict).
4. **Moteur de Suivi** : Logique de création du `TrackedProduct` (si nouveau) et de l'`UserSubscription`. Envoi du premier message "Dashboard".
5. **Background Worker** : Mise en place de la boucle `node-cron` pour la mise à jour automatique des prix, du stock et l'édition dynamique des messages.
6. **Système d'Alertes** : Logique de vérification des seuils et notifications (Baisse de prix / Réapprovisionnement).
7. **Gestion & UX** : Implémentation de la commande `/list` (menu interactif) et intégration de `Chart.js` pour les graphiques.
8. **Options Avancées** : Ajout du support Proxy et de la logique d'affiliation (désactivés par défaut).
