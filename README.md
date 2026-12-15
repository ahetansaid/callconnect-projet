# Turbo Transport

Site vitrine One Page d’un transporteur routier de marchandises basé à Cotonou : présentation, simulateur de prix par trajet, demande de devis.
Projet de démonstration : coordonnées, chiffres et témoignages sont fictifs et à valider avant publication.
En ligne : https://turbo-transport-ten.vercel.app/

## Stack et choix techniques

- **Vite + JavaScript natif** : sortie statique, aucun framework à configurer, JS initial ≈ 14 Ko gzip (frontières de la mini-carte comprises), CSS intégré au HTML.
- **Rendu des contenus au build** : un petit plugin Vite (`vite.config.js`) remplace les jetons `{{ nom }}` d’`index.html` par les gabarits de `src/scripts/templates.js`, générés depuis `src/data/`. Le HTML livré contient tout le contenu (SEO, lisible sans JS, pas de décalage de mise en page) et aucune donnée métier n’est écrite en dur dans la page. Un jeton inconnu fait échouer le build.
- **Three.js en import dynamique** : camion et route en primitives. L’illustration SVG s’affiche d’abord ; la bibliothèque n’est téléchargée qu’à la première interaction (défilement, souris, toucher, clavier) et seulement si l’appareil s’y prête : GPU matériel (pas de rendu logiciel SwiftShader/llvmpipe), ≥ 3 cœurs, pas de mouvement réduit, d’économie de données ni de connexion 2G.
- **Carte réelle du Bénin** : frontières et 12 départements (geoBoundaries), pays voisins et fleuve Niger (Natural Earth), tous en domaine public. `npm run geo` retélécharge et simplifie les tracés dans `src/data/geo.js`.
- **Vercel** : hébergement statique, CDN, déploiement à chaque `git push`, en-têtes de sécurité dans `vercel.json`.
- **Polices auto-hébergées** (Barlow Condensed 600/700, Source Sans 3 variable) : aucune requête tierce, CSP stricte possible.

## Commandes

```sh
npm install
npm run dev             # http://localhost:5173
npm run build           # dist/
npm run preview         # teste le build
npm run test:simulator  # 14 scénarios du moteur de calcul (Node, sans dépendance)
npm run geo             # régénère src/data/geo.js (frontières), accès réseau requis
```

## Organisation

- `src/data/` : entreprise et chiffres (`company.js`), villes et distances (`distances.js`), frontières générées (`geo.js`), véhicules et tarifs (`pricing.js`), services, FAQ, témoignages.
- `src/simulator/` : `pricing-engine.js` (calcul pur, testable), `ui.js` (DOM), `simulator.js` (orchestration), `summary.js` (récapitulatif envoyé au formulaire).
- `src/scripts/` : gabarits de build, cartes SVG générées, navigation, formulaire, apparitions au scroll.
- `src/three/` : `scene.js`, `truck.js`, `road.js`.
- `src/styles/` : `base.css` (tokens, polices, focus), `layout.css`, un fichier par composant dans `components/`.
- `public/` : polices, favicon, image Open Graph, robots, sitemap, page 404.
- `tools/build-geo.mjs` : génération des frontières (téléchargement, simplification Douglas-Peucker, découpe à l’emprise).

## Modifier sans toucher à la logique

| Je veux changer… | Fichier |
|---|---|
| Téléphone, e-mail, adresse, horaires, chiffres clés | `src/data/company.js` |
| Tarifs, véhicules, coefficients, options | `src/data/pricing.js` |
| Villes et distances (passage par Cotonou si pas de liaison directe) | `src/data/distances.js` |
| Prestations, FAQ, témoignages | `src/data/services.js`, `faq.js`, `testimonials.js` |
| Titre, description, Open Graph | `<head>` d’`index.html` |

Le JSON-LD (MovingCompany, Service, FAQPage), la carte des zones, le tableau de flotte et l’exemple de trajet du hero sont régénérés depuis ces fichiers à chaque build.

## Accessibilité et performance

- Référentiel visé : WCAG 2.2 AA. Contrastes mesurés et notés dans `base.css`, focus visible 3 px, cibles ≥ 44 px, lien d’évitement, champs obligatoires signalés en texte, erreurs liées aux champs avec récapitulatif `role="alert"`, résultat du simulateur en `aria-live`, `prefers-reduced-motion` respecté (3D remplacée par l’image, animations coupées).
- Sécurité : CSP `script-src 'self'`, `frame-ancestors 'none'` + `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. Le formulaire ne stocke rien : il ouvre un e-mail ou WhatsApp prérempli (champ piège anti-robots).

## Limites connues

1. Distances routières approximatives : à valider avant tout devis ferme.
2. Pas d’envoi serveur du formulaire (hors périmètre) : un back-end avec limitation de débit serait la suite logique.
3. Mentions légales et RCCM à compléter avant mise en service.
