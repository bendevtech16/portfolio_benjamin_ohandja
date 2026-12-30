# Portfolio — Benjamin Ohandja (`portfolio_benjamin_OHANDJA`)

Portfolio personnel bilingue (**FR / EN**) au style minimaliste brutaliste, conçu avec **Angular 21** (zoneless, signaux, composants autonomes) et **Tailwind CSS v4**.  
Il fonctionne **sans base de données** afin d’être hébergé simplement sur **Vercel** ou **Netlify**.

---

## Fonctionnalités

- **Vitrine publique recruteurs (`/`)** : présentation, photo, coordonnées, lien WhatsApp direct, logos des langages et technologies avec infobulles au survol, filtres dynamiques par catégorie (`Web`, `Mobile`, etc.) et par outil, modale détaillée des projets.
- **Aucun bouton d’édition visible pour les recruteurs** : aucun lien ni bouton *Ajouter*, *Modifier* ou *Supprimer* n’apparaît sur la page publique.
- **Thème clair / sombre / système** et **bascule FR / EN** mémorisés dans le navigateur.
- **Téléchargement du CV PDF réel** : sert directement votre fichier PDF statique configuré dans `src/app/data/portfolio.data.ts`.
- **Dashboard Admin privé (`/admin`)** : route séparée, chargée à la demande et exclue de l’indexation (`public/robots.txt`), permettant de préparer et gérer vos projets Web & Mobile avant publication.

---

## Accéder et utiliser l’espace Admin (`/admin`)

1. Ajoutez **`/admin`** à la fin de l’URL de votre site :
   - En local : `http://localhost:3000/admin`
   - En production : `https://votre-domaine.com/admin`
2. **Première visite** : choisissez une phrase secrète (6 caractères minimum). Elle n’est jamais enregistrée en clair : seule une empreinte hachée (**PBKDF2 + sel aléatoire**) est conservée dans le navigateur, et le déverrouillage reste uniquement en mémoire pendant la session.
3. **Gestion des projets** :
   - Cliquez sur **« Ajouter un projet »** pour créer un projet (`Web`, `Mobile`, `Data`, `API`, `Autre`).
   - Sélectionnez les outils dans le registre (`TOOL_REGISTRY`) ou ajoutez librement des outils personnalisés (`extraTools`).
   - Renseignez un lien de démo, un dépôt GitHub, une URL d’image ou importez une image locale.
   - Modifiez ou supprimez vos brouillons locaux directement depuis la liste.

> **Important (mode sans base de données)** : les ajouts effectués dans `/admin` sont d’abord enregistrés en brouillon local (`localStorage`) dans votre navigateur. Pour que tous les recruteurs voient un nouveau projet en ligne, suivez l’étape de publication ci-dessous.

---

## Publier un nouveau projet (sans base de données)

Deux méthodes simples :

### Méthode 1 — Depuis `/admin` (recommandée)
1. Créez ou modifiez vos projets dans `/admin`.
2. Cliquez sur **« Copier code TS »** (ou **« Exporter JSON »** pour garder une sauvegarde).
3. Ouvrez `src/app/data/portfolio.data.ts` et remplacez le tableau `PORTFOLIO_PROJECTS` par le code copié.
4. Poussez vos modifications sur GitHub : **Vercel** ou **Netlify** redéploie automatiquement le site à jour.

### Méthode 2 — Directement dans le code
Ajoutez un objet dans `PORTFOLIO_PROJECTS` (`src/app/data/portfolio.data.ts`).  
Si vous utilisez une image locale, placez-la dans `src/assets/images/` et référencez-la avec `/assets/images/nom-du-fichier.jpg`.

### Ajouter une nouvelle technologie / un nouveau langage
1. Ajoutez son identifiant au type `ToolId` dans `src/app/models/portfolio.model.ts`.
2. Déclarez l’outil dans `TOOL_REGISTRY` (`src/app/data/tools.registry.ts`) — mettez `showInHero: true` pour l’afficher aussi dans la section compétences en haut de page.
3. (Optionnel) Ajoutez son SVG dans `src/app/components/tech-icon/tech-icon.ts` ; sans SVG dédié, un monogramme propre est affiché automatiquement.

---

## Mettre à jour le CV PDF

1. Déposez votre nouveau fichier PDF dans `public/assets/aistudio/` (ou `public/assets/cv/`).
2. Mettez à jour `PROFILE_INFO.cvFiles` dans `src/app/data/portfolio.data.ts` :

```ts
cvFiles: {
  fr: '/assets/aistudio/CV_BENJAMIN-OHANDJA_7de8686f.pdf',
  en: '/assets/aistudio/CV_BENJAMIN-OHANDJA_7de8686f.pdf',
},
```

Vous pouvez utiliser un seul fichier ou deux PDF distincts (`fr` et `en`).

---

## Structure principale du projet

```text
public/
  _redirects              # Redirection SPA pour Netlify (/admin -> index.html)
  robots.txt              # Bloque l’indexation de /admin
  assets/aistudio/        # Photo de profil et CV PDF
src/
  assets/images/          # Visuels des projets
  app/
    app.routes.ts         # / (HomePage) et /admin (AdminPage lazy-loaded)
    app.routes.server.ts  # Prerender public, rendu client pour /admin
    models/               # Types TypeScript stricts (ProjectItem, ToolId...)
    data/
      tools.registry.ts   # Registre unique des langages et technologies
      portfolio.data.ts   # Profil, CV, projets publiés et traductions FR/EN
    pages/
      home/               # Portfolio public recruteurs
      admin/              # Studio d’administration privé
    components/
      header/             # Langue, thème et bouton de téléchargement du CV
      hero/               # Portrait, bio, contacts, WhatsApp et logos
      projects-grid/      # Grille publique et filtres dynamiques
      project-modal/      # Détail d’un projet (lecture seule)
      project-editor-modal/ # Formulaire réactif utilisé uniquement dans /admin
      tech-icon/          # Composant réutilisable des logos vectoriels
      footer/             # Liens sociaux et copyright
    services/
      portfolio-state.ts  # État réactif (signaux Angular)
      project-repository.ts # Persistance locale, validation et export JSON/TS
      admin-auth.ts       # Verrou local PBKDF2 en mémoire pour /admin
```

---

## Commandes utiles

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement (port 3000)
npm run dev

# Compiler pour la production
npm run build

# Vérifier le lint (ESLint)
npm run lint

# Lancer les tests unitaires (Vitest)
npx ng test --watch=false
```

---

## Déploiement (Vercel / Netlify)

- **Commande de build** : `npm run build`
- **Dossier de sortie statique** : `dist/app/browser`
- **Netlify** : le fichier `public/_redirects` est inclus automatiquement pour gérer `/admin` sans erreur 404.
- **Vercel** : configurez le dossier de sortie `dist/app/browser` (et une réécriture SPA vers `/index.html` si vous utilisez le mode statique pur).

---

## Note sécurité

Le verrou de `/admin` protège l’accès visuel côté navigateur sans serveur ni base de données. Les données réellement visibles par tous les recruteurs proviennent exclusivement du code versionné dans votre dépôt GitHub (`src/app/data/portfolio.data.ts`). 

************************************ bien jouer ***************************************
