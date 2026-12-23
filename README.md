# Miraglow

Reconstitution interactive de la boutique Olvena à partir de six captures vidéo de bureau. Le site statique fonctionne sans installation de dépendances.

## Lancement local

Depuis la racine du dépôt, exécuter `python3 -m http.server 8174 --bind 127.0.0.1`, puis ouvrir le port 8174 dans le navigateur. Les routes du catalogue utilisent des fragments comme `#eyes`, `#all` et `#lipstick`.

## Périmètre

- Navigation, carrousels, fiches rapides, recherche, filtres, composition de routines et panier côté navigateur.
- Le profil invité, la réduction et le panier utilisent localStorage. Aucun compte distant, paiement, envoi de courriel ou traitement de commande. Les données commerciales, avis et coordonnées sont des exemples.
- Les visuels et la séquence vidéo sont extraits des références fournies. Certaines zones masquées et fiches non visibles sont approximatives. La mise en page mobile est extrapolée. Vérifier les droits sur les contenus avant diffusion commerciale.
- Polices Manrope et icônes Lucide distribuées avec leurs licences dans assets.
