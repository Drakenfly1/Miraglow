# Miraglow

Reconstitution interactive de la boutique Olvena à partir de six captures vidéo de bureau. Application React 19 et TypeScript en mode strict, avec Motion pour les animations et Vite pour la compilation.

## Lancement local

Utiliser Node.js 22.12+ ou 24. Depuis la racine, exécuter `npm ci` puis `npm run dev`. La commande `npm run build` vérifie les types et produit le site statique dans `dist/`. Vérifier ce résultat avec `npm run preview`. Les routes utilisent les fragments `#eyes`, `#all` et `#lipstick`.

## Périmètre

- Navigation, carrousels, fiches rapides, recherche, filtres, composition de routines et panier côté navigateur.
- Le profil invité, la réduction et le panier utilisent localStorage. Aucun compte distant, paiement, envoi de courriel ou traitement de commande. Les données commerciales, avis et coordonnées sont des exemples.
- Les visuels et la séquence vidéo sont extraits des références fournies. Certaines zones masquées et fiches non visibles sont approximatives. La mise en page mobile est extrapolée. Vérifier les droits sur les contenus avant diffusion commerciale.
- Polices Manrope et icônes Lucide distribuées avec leurs licences dans assets.
