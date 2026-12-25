# Miraglow sur House Dev et Supabase

Supabase héberge PostgreSQL et la fonction HTTP miraglow. House Dev sert le site React. Aucun VPS requis.

## Préparer le projet

Créer un projet dédié dans le tableau de bord Supabase. Conserver le mot de passe de base dans un gestionnaire de mots de passe. Dans **Edge Functions → Secrets**, ajouter `MIRAGLOW_QUOTES_KEY` avec une valeur aléatoire de 32 octets ou plus, en hexadécimal. Cette clé privée ouvre commandes, devis et trafic. La fonction utilise aussi `SUPABASE_DB_URL` fourni par Supabase. Ne jamais placer ces valeurs dans GitHub ou Vite.

Sur le PC, depuis le dépôt à jour avec Node 24, utiliser la référence du projet Miraglow ci-dessous. Lancer les commandes une par une et examiner la migration proposée avant validation.

```powershell
npx supabase login
npx supabase link --project-ref yjfvtahidllnewpwlkud
npx supabase db push
npx supabase functions deploy miraglow --use-api --no-verify-jwt
```

La fonction accepte les requêtes publiques de la boutique. Elle contrôle elle-même la clé des routes admin. Garder le schéma miraglow privé, hors des schémas exposés par la Data API. Redéployer la fonction après modification du catalogue de référence ou de la validation.

## Reprendre les données du PC si nécessaire

Sauvegarder la base et arrêter le serveur local avant l’export. Sur le PC qui contient .data/miraglow.sqlite, exécuter `npm run supabase:export`. Ouvrir le fichier confidentiel .data/import-private.sql sur ce PC et exécuter son contenu dans SQL Editor du projet dédié après la migration. Le fichier contient des données clients. Le conserver hors du dépôt et le supprimer après vérification. L’export refuse d’écraser un fichier existant.

Les commandes, devis de moins de 30 jours, abonnés et compteurs par minute sont repris. Les identifiants déjà présents sont ignorés, y compris pour les minutes de trafic communes. Ne pas importer le trafic de développement si on veut des statistiques de production seules. La présence en ligne repart à zéro.

## Publier

La compilation de production utilise déjà https://yjfvtahidllnewpwlkud.supabase.co. Le développement reste sur SQLite. VITE_SUPABASE_URL permet de sélectionner un autre projet. Pour servir Express en production, vider projectUrl dans src/supabase-project.ts avant compilation.

Sur House Dev, choisir Drakenfly1/Miraglow, main, dist, activer Application monopage et déployer. Ne publier aucun autre dossier. Le build utilise npm run build.

## Vérifier

Ouvrir la boutique sur un téléphone, préparer une commande test via le bouton WhatsApp et fermer WhatsApp sans envoyer. Depuis un autre appareil, ouvrir /dashboard/commandes et saisir la clé privée dans Commandes. Vérifier que la commande apparaît une fois, puis modifier son statut et recharger. Le clic enregistre une demande à confirmer, sans preuve de paiement ni d’envoi. Vérifier les visites depuis la vue d’ensemble et tester un devis. Dans Supabase, consulter les logs de la fonction en cas d’erreur.

La connexion générale du tableau de bord reste une démonstration. Le catalogue modifié, les photos et les promotions restent locaux au navigateur. Les devis expirés sont purgés lors du prochain dépôt ou de la prochaine consultation. Surveiller les quotas de fonctions, notamment les signaux de présence envoyés toutes les 25 secondes par onglet visible, et prévoir les sauvegardes.

## Numéro WhatsApp partagé

Déployer la migration de contact avec `npx supabase db push --remote`, puis la fonction avec `npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt`, puis le site avec le mode application monopage activé pour /whatsapp.

Le numéro initial est +237657979006. Pour reprendre un ancien réglage local, le saisir dans Vitrine & contact avec la clé privée des devis. Le numéro public est relu à chaque ouverture de WhatsApp. Les réponses aux devis restent adressées au client. SQLite en développement est indépendant de Supabase en production.

## Logos des marques

Appliquer la migration brand_logos avec `npx supabase db push --remote` puis déployer la fonction avec `npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt` avant de republier le site.

Dans Vitrine & contact, sélectionner la marque, importer un logo autorisé en PNG, WebP ou JPEG et valider avec la clé administrateur. Le logo est redimensionné dans le navigateur et stocké en base. Les logos publiés remplacent les fichiers intégrés au chargement du site et au retour dans l’onglet. Pour supprimer une personnalisation, sélectionner la marque sans importer de fichier et utiliser le bouton de rétablissement.

Les dix fichiers SVG de public/brands proviennent de [detain/svg-logos](https://github.com/detain/svg-logos/tree/b02ee1ac30c7ff4757278337c95588b01ed0954b/svg), dans le dossier de leur initiale. Le PNG CeraVe provient de [Mun-eerah](https://github.com/Mun-eerah/skincare-e-commerce-landing-page/blob/HEAD/images/ceraveLogo.png). Ces visuels de tiers peuvent représenter des versions antérieures. Les marques restent la propriété de leurs titulaires.
