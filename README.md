# Veille AO Nettoyage

Premier produit payant de la plateforme : chaque matin, on envoie aux entreprises de nettoyage les **appels d'offres publics** de leurs départements.

Source : les données publiques et gratuites du **BOAMP** (Bulletin officiel des annonces des marchés publics, publié par la DILA).

## Ce que fait le code

| Commande | Rôle |
|---|---|
| `npm run fetch` | Récupère les nouveaux appels d'offres « nettoyage » et les enregistre dans `data/veille.db` (SQLite) |
| `npm run alerts` | Pour chaque abonné, prépare l'e-mail avec les marchés de ses départements qu'il n'a pas encore reçus |
| `npm run page` | Génère `public/index.html` : la page de présentation avec les prix et la liste des marchés ouverts |
| `npm run prospects` | Liste les entreprises qui ont gagné des marchés de nettoyage ces 6 derniers mois → `data/prospects.csv` |
| `npm run all` | `fetch` + `alerts` + `page` à la suite (c'est ce qu'on lancera chaque matin) |

Aucune dépendance à installer : il faut seulement **Node.js 22.5 ou plus** (SQLite est intégré à Node).

## Démarrer

```bash
npm run all
npm run prospects
```

Ensuite, ouvre `public/index.html` dans ton navigateur et les aperçus d'e-mails dans `outbox/`.

## Les abonnés

Copie `data/abonnes.exemple.json` en `data/abonnes.json`, puis remplis-le :

```json
[
  { "nom": "Propreté Martin", "email": "contact@exemple.fr", "departements": ["35", "56"], "motsExclus": ["graisse"], "actif": true }
]
```

- `departements` vide = toute la France.
- `motsExclus` retire les annonces hors sujet (par exemple « graisse » pour les bacs à graisse).
- Chaque annonce n'est envoyée qu'une fois à chaque abonné.

## Envoyer de vrais e-mails

Sans configuration, les e-mails sont seulement **écrits dans `outbox/`** : rien n'est envoyé.

Pour envoyer pour de vrai, crée un compte chez [Resend](https://resend.com) (offre gratuite pour commencer). Vérifie ton nom de domaine chez eux, puis lance :

```bash
RESEND_API_KEY=ta_cle EXPEDITEUR="Veille AO <alertes@ton-domaine.fr>" npm run alerts
```

Pour le bouton « Essai gratuit » de la page, définis ton adresse : `CONTACT_EMAIL=toi@ton-domaine.fr npm run page`.

## Les prospects

`data/prospects.csv` s'ouvre dans Excel ou LibreOffice. La colonne `taille_probable` marque comme **cible** les entreprises qui ont gagné 1 à 5 marchés sur 3 départements au plus, hors grands groupes connus.

C'est une estimation : un avis peut contenir plusieurs lots (sécurité incendie, contrôle technique…). Certaines entreprises ne font donc pas de nettoyage. Vérifie avant de contacter.

Pour la prospection : contacte les entreprises sur leur adresse professionnelle, en parlant de leur activité. Propose toujours un moyen simple de refuser, et ne les recontacte pas s'ils disent non (règles de la CNIL pour la prospection B2B).

## Automatique chaque matin (GitHub Actions)

Le fichier `.github/workflows/veille-quotidienne.yml` lance la veille **tous les jours à 7 h 17 (heure de Paris en hiver)** :
il récupère les annonces, envoie les alertes, met à jour la page et, le lundi, la liste de prospects.
Il enregistre ensuite `data/veille.db` dans le dépôt : c'est ce qui évite d'envoyer deux fois la même annonce.

Pour le lancer à la main : onglet **Actions** du dépôt → « Veille quotidienne » → **Run workflow**.

Réglages, dans **Settings → Secrets and variables → Actions** :

| Nom | Type | Rôle |
|---|---|---|
| `ABONNES_JSON` | Secret | Le contenu de ton `abonnes.json` (la liste des clients reste privée) |
| `RESEND_API_KEY` | Secret | Clé Resend pour envoyer les e-mails |
| `EXPEDITEUR` | Variable | Ex. `Veille AO <alertes@ton-domaine.fr>` |
| `CONTACT_EMAIL` | Variable | L'adresse du bouton « Essai gratuit » |

Tant que `RESEND_API_KEY` n'est pas défini, **aucun e-mail n'est envoyé**.

## Mettre la page en ligne (gratuit)

GitHub Pages n'est pas gratuit pour un dépôt privé. Utilise plutôt **Cloudflare Pages** :
connecte ce dépôt, sans commande de build, avec `public` comme dossier de sortie.
La page se mettra à jour toute seule après chaque veille.

## Trouver les premiers clients

Tout est dans [`docs/prospection.md`](docs/prospection.md) : qui contacter, l'e-mail type, la relance, le suivi de l'essai et les règles à respecter.

## Prochaines étapes

1. Remplacer le lien e-mail par un vrai formulaire d'inscription, puis le paiement (Stripe).
2. Ajouter le résumé de chaque annonce par IA (offre Pro).
3. Ajouter d'autres métiers : il suffit de changer `METIER` dans `src/config.js`.

## Remarque pour un environnement avec proxy

Si `fetch failed` apparaît derrière un proxy d'entreprise, lance les commandes avec `NODE_USE_ENV_PROXY=1` (Node 22.21 ou plus).
