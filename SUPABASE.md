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

La compilation de production utilise déjà https://yjfvtahidllnewpwlkud.supabase.co. En développement, les comptes et commandes connectées utilisent Supabase. Les autres routes utilisent SQLite par défaut. Pour tout tester sur Supabase, définir VITE_SUPABASE_URL dans .env.local. VITE_SUPABASE_URL permet de sélectionner un autre projet. Pour servir Express en production, vider projectUrl dans src/supabase-project.ts avant compilation.

Sur House Dev, choisir Drakenfly1/Miraglow, main, dist, activer Application monopage et déployer. Ne publier aucun autre dossier. Le build utilise npm run build.

## Vérifier

Ouvrir la boutique sur un téléphone, préparer une commande test via le bouton WhatsApp et fermer WhatsApp sans envoyer. Depuis un autre appareil, ouvrir /dashboard/commandes et saisir la clé privée dans Commandes. Vérifier que la commande apparaît une fois, puis modifier son statut et recharger. Le clic enregistre une demande à confirmer, sans preuve de paiement ni d’envoi. Vérifier les visites depuis la vue d’ensemble et tester un devis. Dans Supabase, consulter les logs de la fonction en cas d’erreur.

Le dashboard nécessite un compte administrateur confirmé. Le catalogue modifié, les photos et les promotions restent locaux au navigateur. Les devis expirés sont purgés lors du prochain dépôt ou de la prochaine consultation. Surveiller les quotas de fonctions, notamment les signaux de présence envoyés toutes les 25 secondes par onglet visible, et prévoir les sauvegardes.

## Numéro WhatsApp partagé

Déployer la migration de contact avec `npx supabase db push --remote`, puis la fonction avec `npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt`, puis le site avec le mode application monopage activé pour /whatsapp.

Le numéro initial est +237657979006. Pour reprendre un ancien réglage local, le saisir dans Vitrine & contact avec la clé privée des devis. Le numéro public est relu à chaque ouverture de WhatsApp. Les réponses aux devis restent adressées au client. SQLite en développement est indépendant de Supabase en production.

## Logos des marques

Appliquer la migration brand_logos avec `npx supabase db push --remote` puis déployer la fonction avec `npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt` avant de republier le site.

Dans Vitrine & contact, sélectionner la marque, importer un logo autorisé en PNG, WebP ou JPEG et valider avec la clé administrateur. Le logo est redimensionné dans le navigateur et stocké en base. Les logos publiés remplacent les fichiers intégrés au chargement du site et au retour dans l’onglet. Pour supprimer une personnalisation, sélectionner la marque sans importer de fichier et utiliser le bouton de rétablissement.

Les dix fichiers SVG de public/brands proviennent de [detain/svg-logos](https://github.com/detain/svg-logos/tree/b02ee1ac30c7ff4757278337c95588b01ed0954b/svg), dans le dossier de leur initiale. Le PNG CeraVe provient de [Mun-eerah](https://github.com/Mun-eerah/skincare-e-commerce-landing-page/blob/HEAD/images/ceraveLogo.png). Ces visuels de tiers peuvent représenter des versions antérieures. Les marques restent la propriété de leurs titulaires.

## La lettre Miraglow

L’éditeur se trouve dans **Dashboard → Newsletter**. Resend assure le transport des messages. Il n’est pas nécessaire de lui importer la liste des abonnés.

### Configurer l’expéditeur

1. Créer un compte sur https://resend.com et ouvrir https://resend.com/domains. Ajouter un domaine ou sous-domaine dont vous contrôlez les DNS. L’adresse de la boutique peut rester sur House Dev. Son sous-domaine gratuit ne suffit que si l’hébergeur vous permet d’y ajouter les enregistrements requis.
2. Copier chez le gestionnaire DNS les enregistrements indiqués par Resend pour l’envoi, notamment SPF et DKIM. Attendre le statut Verified. Éviter de remplacer les enregistrements de réception du courrier existant.
3. Dans https://resend.com/api-keys, créer une clé limitée à l’envoi pour ce domaine. Pour un premier test sans domaine vérifié, utiliser onboarding@resend.dev avec l’adresse du propriétaire du compte Resend comme unique destinataire.
4. Dans Supabase → Edge Functions → Secrets, ajouter les paramètres suivants. Ne jamais mettre les secrets dans Git, les variables VITE ou le navigateur.

| Nom | Valeur |
|---|---|
| RESEND_API_KEY | Clé d’envoi Resend |
| NEWSLETTER_FROM | Miraglow <lettre@news.example.org> en remplaçant le domaine par celui vérifié |
| MIRAGLOW_SITE_URL | https://miraglow.sites.housedev.fr ou l’origine HTTPS publique actuelle, sans chemin |

Conserver MIRAGLOW_QUOTES_KEY pour l’administration. Le serveur vérifie aussi la session et le rôle administrateur. Les routes d’envoi vérifient la clé côté serveur.

### Activer

Depuis le projet lié, exécuter dans cet ordre.

```powershell
git pull origin main
npx supabase db push --remote
npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt
```

Republier main sur House Dev avec dist et le mode application monopage. Ce mode est nécessaire pour /desabonnement et /boutique. Les envois utilisent Supabase en production. Le serveur de développement SQLite ne simule pas la livraison. Pour vérifier l’éditeur localement, utiliser la prévisualisation sans lancer d’envoi réel.

### Envoyer

- Vérifier les inscriptions déjà présentes dans miraglow.subscribers avant le premier envoi. La migration considère les abonnés existants comme consentants. Retirer les adresses de test ou sans accord. Ne pas importer les comptes ni les acheteurs sans consentement. Une adresse désabonnée reste exclue même après une nouvelle saisie dans le formulaire. Une réactivation nécessite un accord vérifié.
- Vérifier la page /boutique?nouveautes=1 dans un autre navigateur. Les modifications locales du catalogue ne sont pas visibles chez les clients. Choisir une autre destination si nécessaire.
- Préparer le titre, l’objet, le texte, la palette et le bouton. Le brouillon est local au navigateur. Déverrouiller avec la clé privée puis envoyer un test à sa propre adresse. Le lien de désabonnement du test est une simulation.
- Après vérification de la liste, des quotas Resend et du rendu, confirmer l’envoi. Garder la page ouverte. Chaque campagne fige sa liste initiale et revérifie les désabonnements avant chaque envoi. Les lots de cinq messages partent individuellement. Pour un envoi interrompu, utiliser Reprendre dans l’historique, sans créer une autre campagne. Attendre une minute si une tentative est encore réservée. Au-delà de 23 heures après une tentative incertaine, la reprise de cette adresse est bloquée pour éviter un doublon. Vérifier les journaux Resend avant intervention.
- Accepté signifie que Resend a pris le message en charge. Consulter https://resend.com/emails pour les livraisons, rejets et plaintes. La liste ne synchronise pas automatiquement les rejets et plaintes du prestataire.

## Comptes

Depuis le dossier du projet, exécuter `npm ci`, puis `npx supabase db push --remote`. Dans Authentication → Users, créer ou identifier un compte confirmé dont vous contrôlez l’adresse. Copier son UUID et exécuter cette requête dans SQL Editor après avoir remplacé le texte entre apostrophes.

```sql
insert into miraglow.admins(user_id)
select id from auth.users
where id = 'UUID_DU_COMPTE'::uuid and email_confirmed_at is not null
on conflict do nothing returning user_id;
```

Vérifier le rôle dans miraglow.admins. Pour le retirer, supprimer uniquement la ligne de cet UUID dans miraglow.admins. Les tables privées sont inaccessibles aux clients directs. La fonction vérifie le jeton auprès de Supabase Auth et contrôle le rôle à chaque appel administratif. Conserver MIRAGLOW_QUOTES_KEY. Déployer la fonction puis reconstruire le site en mode application monopage.

```powershell
npx supabase functions deploy miraglow --remote=yjfvtahidllnewpwlkud --use-api --no-verify-jwt
```

Garder la confirmation par e-mail et les redirections exactes /auth/callback et /reinitialisation sur les origines de production et de développement. Ouvrir le lien dans le navigateur qui a lancé la demande (PKCE). Configurer un SMTP personnalisé pour les clients externes et une politique de mot de passe dans Authentication. Pour Google, activer le fournisseur dans Supabase avec un client OAuth Google Web dont la redirection est https://yjfvtahidllnewpwlkud.supabase.co/auth/v1/callback puis compiler avec VITE_GOOGLE_AUTH=true. Aucun secret OAuth dans Vite.

Pour un autre projet, remplacer ensemble VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY et vérifier la clé publique de secours de la fonction. Le panier et les favoris sont chargés à l’ouverture de session ou au rechargement. La dernière modification enregistrée pour chaque liste prévaut. Les commandes invitées restent indépendantes. L’inscription à la newsletter est facultative.
