# Turbo Transport

Site vitrine One Page pour le transport routier de marchandises au Bénin, avec estimation de trajet et prise de contact.
Projet de démonstration ; les coordonnées, chiffres et témoignages sont fictifs et à valider avant publication.

## Stack

- Vite et JavaScript natif : build statique rapide, modules séparés par responsabilité.
- Three.js : scène low-poly chargée après le rendu initial ; l’image SVG reste disponible en repli.
- Vercel : hébergement statique, CDN et déploiement depuis le dépôt GitHub.

## Démarrer

```sh
npm install
npm run dev
npm run build
npm run preview
npm run test:simulator
```

## Organisation

- `src/data/` : coordonnées, services, villes, distances, flotte et tarifs.
- `src/simulator/` : moteur pur, interface, orchestration et tests Node.
- `src/scripts/` : rendu des contenus, navigation, formulaire et apparitions au scroll.
- `src/three/` : camion et route 3D, import différé.
- `src/styles/base.css` : palette, mise en page, composants et responsive.
- `public/` : icône, plan du site, règles robots, illustrations et page 404.

Modifiez les informations commerciales dans `src/data/company.js`, les tarifs dans `src/data/pricing.js`, et les distances dans `src/data/distances.js`. Les distances sont approximatives et doivent être validées avant tout devis ferme.

Le formulaire prépare un courriel avec `mailto:` ; aucun message n’est envoyé ni stocké côté serveur. Les témoignages d’exemple sont fictifs. L’illustration photographique du hero provient de [Pexels — camion sur une route en Afrique](https://www.pexels.com/photo/wide-load-truck-on-open-highway-in-africa-36298868/).

## Déploiement

Vercel utilise `npm run build` et le dossier `dist`. Après connexion du projet, un `git push` sur la branche principale déclenche le déploiement. La configuration des domaines et les coordonnées de contact restent à valider avant diffusion.
