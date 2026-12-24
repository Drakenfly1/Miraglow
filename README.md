# Miraglow

Pour House Dev en hébergement statique, suivre [le guide Supabase](SUPABASE.md). Les instructions Express et SQLite ci-dessous concernent le mode local ou un serveur Node.
Boutique de soins en français. React 19, TypeScript strict, Motion, Lucide, React Router, Express et SQLite.

## Lancer

Utiliser Node.js 24 et npm. Exécuter `npm ci`, puis `npm run dev` (port 5173). Le serveur écoute sur l’interface locale. Les variables HOST et PORT permettent d’adapter l’écoute.

- `npm test` vérifie la validation des demandes de devis et le calcul des prix.
- `npm run build` vérifie les types puis compile le site dans dist.
- `npm start` sert le site compilé, les routes directes et l’API sur le port 3000.
- `npm run preview` sert uniquement le site statique. Sans API, WhatsApp reste disponible sans enregistrement du devis.

## Organisation MVC

- src/models/catalog.ts regroupe les références, les prix indicatifs en XAF et les catégories.
- src/controllers/ShopProvider.tsx gère le panier, les favoris et le profil local. Les données restent dans le navigateur.
- src/views contient les écrans et leurs composants partagés. Les feuilles de style sont dans src/styles.
- src/App.tsx déclare les routes. Les paramètres de recherche et de filtre sont partageables par URL.
- server/start.ts reçoit les demandes de devis. server/quotes.ts valide les références et les quantités, recalcule les prix et gère le stockage.

## Devis et mise en service

Le panier enregistre le numéro WhatsApp international, la note et les articles dans `.data/miraglow.sqlite`, puis propose le partage de la référence par WhatsApp. Les anciennes demandes par e-mail restent consultables. Le registre supprime les demandes de plus de 30 jours au prochain accès. Utiliser un volume privé persistant.

Dans `/dashboard/devis`, lancez `npm run dev` puis exécutez `npm run quotes:key` dans un second terminal du projet. La clé locale reste dans `.data/quotes-dev.key`, ignoré par Git. Une variable `MIRAGLOW_QUOTES_KEY` définie sur le serveur est prioritaire et ne sera pas affichée. En production, configurez `MIRAGLOW_QUOTES_KEY` avec un secret aléatoire long côté serveur, puis redémarrez le service sur HTTPS. Sans clé, la consultation en production reste désactivée. Ne jamais utiliser un préfixe VITE_ pour ce secret. La clé saisie reste en mémoire jusqu’au verrouillage ou au départ de la page.

Actualisez la liste, ouvrez une demande, ajustez la réponse puis enregistrez-la. WhatsApp ouvre le message prérempli pour le destinataire. Après envoi manuel, enregistrez le statut « Répondu ». Aucune synchronisation des conversations WhatsApp.

L’option VITE_ORDER_EMAIL, définie avant compilation, ajoute un lien vers le logiciel de messagerie du visiteur. Utiliser uniquement une adresse commerciale publique. Le téléchargement et la copie de la sélection restent disponibles sans service distant.

Avant une ouverture commerciale, vérifier les références, formats, prix, stocks et droits des visuels. Les illustrations générées sont des approximations. Les 36 références utilisent quatre planches de neuf produits dans public/ (products, dermo, artisan, pharma), indexées par tile de 0 à 35. Les visuels éditoriaux sont dans campaign.webp et editorial.webp. Les logos SVG redessinés dans src/views/components/Brand.tsx sont à valider auprès des marques. Les références artisanales sont des suggestions sans fournisseur confirmé. Prévoir HTTPS, politique de confidentialité, gestion des accès et sauvegardes, traitement des demandes et intégration du paiement et des expéditions. Ne pas exposer le serveur de développement.

## Administration de démonstration

Ouvrir `/admin` et cliquer sur **Se connecter** sans remplir les champs. La session de démonstration reste dans l’onglet. Aucun mot de passe n’est vérifié ou transmis. Ne pas saisir de vrais identifiants. Sur un hébergement statique, rediriger les routes React vers `index.html`.

- Dans `/dashboard`, le graphique apparaît dès l’ouverture. « Ce navigateur uniquement » utilise les 20 000 dernières pages vues de la boutique conservées localement sur 367 jours. Les ouvertures du dashboard ne comptent pas. « Tous les visiteurs du site » utilise les agrégats du serveur après saisie de la clé des devis. Une session HTTP-only limitée au trafic dure au maximum huit heures et prend fin à la déconnexion ou au redémarrage du serveur. La production nécessite HTTPS. Les compteurs se rafraîchissent toutes les 15 secondes. Le graphique bascule entre visites et pages vues. Les périodes 1 h, 6 h et 24 h sont glissantes à la minute. Les autres suivent le calendrier de Douala, journée en cours comprise.
- Pour le domaine hébergé, déployer le serveur Node et le client ensemble, avec `npm run build`, `npm start`, `MIRAGLOW_QUOTES_KEY`, un répertoire `.data` persistant et le routage de `/api` vers ce serveur. Ouvrir le dashboard sur ce même domaine. Un hébergement statique seul ne collecte aucune visite. La collecte commence après déploiement, sans historique rétroactif.
- Le navigateur envoie un identifiant aléatoire temporaire sur les pages boutique, au changement de chemin puis toutes les 25 secondes quand l’onglet est visible. Une minute sans signal retire le navigateur du compteur en ligne. Après 30 minutes sans activité une nouvelle visite commence. Les agrégats par minute sont conservés 367 jours avec nettoyage à la prochaine collecte. Ni URL, ni coordonnées, ni adresse IP ne sont inscrites dans ces tables. Les compteurs dépendent du JavaScript client et ne garantissent pas un décompte des personnes physiques.
- `/panier` conserve les variantes, les quantités, les devis et la commande WhatsApp. Vider le panier ne supprime ni les commandes ni les favoris.
- `/dashboard/catalogue` permet de modifier une fiche, de restaurer une référence initiale ou de supprimer un ajout. Le stock est manuel et limite les quantités du panier. Le devis serveur reste disponible pour les références inchangées.
- `/dashboard/studio` prépare une photo sur fond uni, estime l’axe du produit, puis permet de corriger le cadrage, la perspective et la lumière. Cliquer sur **Utiliser la photo** avant d’enregistrer. L’export PNG fonctionne sans créer de fiche.
- `/dashboard/commandes` affiche les demandes initiées depuis le panier. Le client doit envoyer le message dans WhatsApp. La clé privée des devis ouvre la liste du serveur. Le vendeur rapproche les références et met à jour les états manuellement. L’export JSON peut contenir des prénoms.

Le catalogue et les réglages restent locaux au navigateur et à l’origine du site. Ouvrir la boutique dans un second onglet du même navigateur pour tester. Le quota de stockage limite le nombre de photos. Effacer les données du site efface les modifications. Pour une exploitation multi-utilisateur, prévoir une authentification serveur, un stockage partagé des images. Ne jamais publier une API d’administration ouverte derrière cette connexion de démonstration.

### Détourage local et catalogue

Le Studio charge [U²-Net small](https://github.com/xuebinqin/U-2-Net) à la première photo opaque. Le modèle ONNX provient de [rembg](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx), licence Apache 2.0 dans `public/u2netp-LICENSE.txt`. ONNX Runtime Web exécute le modèle dans le navigateur. Publier intégralement le dossier `dist/assets`. Le build livre le moteur et le modèle en fragments texte Base64 et le module de démarrage en JavaScript standard. Ne pas rediriger les fichiers `.txt` ou `.js` vers la page HTML. Le navigateur doit prendre en charge WebAssembly SIMD et la politique de sécurité du site doit autoriser son exécution. La photo ne quitte pas le navigateur.

Pour une main ou un décor encore visible, choisir « Tracé », poser des points le long du contour puis « Découper ». Le mode Source préserve le fond initial. Le réglage de perspective ajuste la largeur de l’objet selon sa hauteur. Aucune face cachée ni mention d’étiquette n’est générée. Le PNG et le WebP de la fiche gardent la transparence si la case est cochée.

Dans le catalogue, le bouton de personnalisation règle le nombre maximal de colonnes et la visibilité des catégories et du stock. La grille s’adapte à la largeur disponible.

### Devises et Studio

Les prix sont saisis en XAF. Le choix automatique applique le XAF au Cameroun, au Tchad, en Centrafrique, au Gabon, en République du Congo et en Guinée équatoriale, l’euro ailleurs en Afrique et le dollar US dans les autres régions. Sans localisation, le XAF est utilisé. Le serveur lit le code pays transmis par Cloudflare, Vercel ou CloudFront. Sans cet en-tête, la boutique estime la région via le fuseau horaire. Le choix manuel reste prioritaire jusqu’au retour à « Automatique ». Les montants affichés sont indicatifs, sans encaissement en ligne.

Après une mise à jour du dépôt, arrêter Vite et exécuter `npm ci` puis `npm run dev` à la racine du projet. Le Studio charge les fichiers WebAssembly depuis la version verrouillée de ONNX Runtime Web.

### Coffrets et fêtes

Dans le dashboard, « Vitrine & contact » permet de prévisualiser la bannière de Noël, choisir son thème, son texte, sa destination et la date de fin du compte à rebours. La date est interprétée dans le fuseau du navigateur. Après l’échéance, la bannière reste en place sans compteur jusqu’à sa désactivation.

Les coffrets publiés contiennent deux à quatre références distinctes, facturées au prix cumulé des articles. Le premier coffret visible fournit les visuels de la bannière. Un article désactivé masque le coffret entier. Un stock à zéro le laisse visible et bloque l’ajout. Un libellé promotionnel ne change pas le prix. Renseigner les prix courant et précédent pour afficher une réduction.

Ces paramètres utilisent le stockage local de la démonstration. Les onglets du même navigateur se mettent à jour à l’enregistrement. Le serveur de devis conserve son propre catalogue initial.

### Préférences locales

Dans **Vitrine & contact**, saisissez le numéro WhatsApp avec son indicatif et enregistrez-le indépendamment de la campagne. La clé administrateur permet de publier le numéro pour tous les navigateurs. Chaque ouverture de WhatsApp vérifie le destinataire sur le serveur. Vous pouvez également choisir la forme des compteurs et le message après échéance.

Les catalogues de la boutique et du dashboard mémorisent séparément la taille de page (8, 12 ou 24 produits). Un changement de filtre ramène à la première page.

Dans **Studio photo**, « Améliorer la qualité » applique une réduction du bruit, une correction des tons et un renforcement des contours. Les exports PNG et WebP passent de 900 à 1 600 pixels de côté. Le mode HD augmente le stockage nécessaire et ne reconstitue pas les détails absents de la source.

### Univers et recherches sur mesure

Les filtres Homme et Femme comprennent aussi les produits mixtes. Enfants est une sélection distincte. Dans le dashboard, modifiez le champ Univers de chaque fiche. Les nouveaux produits ont des illustrations générées et des prix indicatifs à vérifier avec les fournisseurs.

La page `/sur-mesure` accepte une demande sans panier. Les demandes sont identifiées par « Sur mesure » dans le registre privé des devis. Si le serveur est indisponible, le formulaire propose de transmettre directement le texte sur WhatsApp sans confirmer son enregistrement.

### Formats et coloris

Dans **Catalogue**, ouvrez une fiche pour définir son format principal et son tarif. Le bouton **Ajouter un format** associe un prix XAF à chaque contenance supplémentaire. Activez **Proposer des coloris** et séparez les noms par un point-virgule. Les coloris partagent les prix des formats et le stock est commun à la fiche.

Les variantes sont distinctes dans le panier. Les devis serveur contrôlent les formats, les coloris et les prix du catalogue initial. Les modifications de démonstration restent locales et les produits modifiés sont commandables directement sur WhatsApp. Vérifiez les prix, formats, teintes et illustrations auprès des fournisseurs avant publication.

Le spinner Motion adapte le [loader AHMED-MIT de Uiverse.io](https://github.com/uiverse-io/galaxy/blob/main/loaders/AHMED-MIT_cold-ape-73.html) sous [licence MIT](public/uiverse-LICENSE.txt).

### Historique partagé des commandes

- Lancer le serveur Node.js 24 avec `npm ci`, `npm run build` puis `npm start`. Définir `MIRAGLOW_QUOTES_KEY` côté serveur. En conteneur, définir `HOST=0.0.0.0` et le port attendu par la plateforme. Publier le site en HTTPS et acheminer `/api/*` vers cette même instance sans cache. Un hébergement du seul dossier `dist` ne permet pas la synchronisation.
- Monter un volume persistant privé sur `.data` et sauvegarder `.data/miraglow.sqlite`. La base est partagée entre devis et commandes. Le registre des commandes n’est pas purgé à la suppression des devis.
- Le bouton WhatsApp crée une demande « À confirmer » dès le clic. Une référence unique évite les doublons. L’envoi dans WhatsApp et le paiement ne sont pas vérifiés. Si le serveur ne répond pas, le navigateur réessaie au retour en ligne, à la réouverture du site et chaque minute tant que la page est visible et que les données locales sont conservées.
- Ouvrir **Commandes**, saisir la clé des devis et choisir **Afficher les commandes du site**. Le registre et les dernières commandes se mettent à jour toutes les dix secondes. La clé reste en mémoire jusqu’au rechargement, au verrouillage ou à la déconnexion.
- Les anciennes commandes sauvegardées dans le navigateur du vendeur peuvent être importées après déverrouillage sur ce même domaine. Les anciennes données présentes seulement sur les appareils clients ne sont pas récupérables par le vendeur. Les imports et les articles personnalisés non vérifiables dans le catalogue serveur sont signalés pour vérification.
