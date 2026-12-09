# Trouver les 10 premiers clients

Objectif : **10 entreprises de nettoyage qui testent gratuitement pendant un mois**, puis 3 à 5 qui passent au payant.

## 1. Choisir qui contacter

Ouvre `data/prospects.csv` dans Excel ou LibreOffice et garde seulement les lignes marquées **petite (cible)**.

Commence par **un ou deux départements** que tu connais ou qui ont beaucoup d'annonces. Tu pourras dire « il y a eu X marchés dans votre département ce mois-ci », ce qui est bien plus parlant.

Pour chaque entreprise, cherche sur Google ou sur annuaire-entreprises.data.gouv.fr :
- son site ou sa page LinkedIn ;
- son adresse e-mail **professionnelle** (contact@, devis@, ou celle du gérant si elle est publiée) ;
- le prénom du gérant, si possible.

Note tout dans le tableau de suivi (section 5).

## 2. Le premier e-mail

Court, personnel, envoyé **à la main** depuis ta propre adresse. Pas d'envoi en masse : 5 à 10 par jour suffisent.

> **Objet :** Marchés publics de nettoyage dans le [département]
>
> Bonjour [Prénom],
>
> J'ai vu que [Nom de l'entreprise] a remporté un marché de nettoyage pour [nom de l'acheteur] cette année. Félicitations !
>
> Je développe un petit service qui surveille chaque jour les appels d'offres publics et envoie chaque matin ceux de nettoyage pour vos départements. Rien que dans le [département], il y en a eu [X] le mois dernier.
>
> Je cherche quelques entreprises pour le tester **gratuitement pendant un mois**, en échange de votre avis. Vous pouvez voir à quoi ça ressemble ici : [lien vers la page].
>
> Ça vous intéresse ? Il me suffit de savoir quels départements vous couvrez.
>
> Bonne journée,
> [Ton prénom et nom]
> [Ton e-mail]
>
> *Si vous ne souhaitez pas être recontacté, répondez simplement « non merci ».*

Le nom de l'acheteur et le nombre de marchés viennent de `prospects.csv` et de la page des marchés ouverts. Sans ces détails, l'e-mail ressemble à du spam.

## 3. La relance (une seule, 5 à 7 jours après)

> **Objet :** Re : Marchés publics de nettoyage dans le [département]
>
> Bonjour [Prénom],
>
> Je me permets une petite relance. Cette semaine, [X] nouveaux appels d'offres de nettoyage sont sortis dans votre zone, par exemple : « [titre d'une annonce réelle] » (réponse avant le [date]).
>
> L'essai d'un mois est toujours possible, sans engagement.
>
> [Ton prénom]

Sans réponse après la relance, **on arrête**. On ne recontacte pas quelqu'un qui a dit non.

## 4. Pendant l'essai

Quand quelqu'un dit oui :
1. Ajoute-le dans le secret `ABONNES_JSON` (voir le README), avec ses départements.
2. Après une semaine, appelle-le ou écris-lui : *Les annonces sont-elles utiles ? Y en a-t-il hors sujet ? Qu'est-ce qui manque ?*
3. Corrige ce qui revient souvent : mots à exclure, nouveaux départements, résumé des annonces…
4. À la fin du mois, demande simplement : *« Est-ce que vous seriez prêt à payer 9 € par mois pour continuer ? »*. Leur réponse vaut plus que n'importe quelle étude de marché.

## 5. Tableau de suivi

| Entreprise | Dép. | E-mail | 1er e-mail | Relance | Réponse | Essai | Payant |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 6. Les règles à respecter (prospection B2B en France)

- Écris uniquement à des **adresses professionnelles**, pour parler de leur **activité** (le nettoyage, les marchés publics).
- **Présente-toi clairement** : ton vrai nom et ton adresse e-mail.
- Donne toujours un **moyen simple de refuser**, et respecte-le.
- Ne revends pas et ne partage pas ces adresses.
- Les règles exactes sont sur le site de la CNIL (rubrique « prospection commerciale par courrier électronique »).

Avant de faire payer qui que ce soit, il faudra aussi un statut (la micro-entreprise est le plus simple), à déclarer sur formalites.entreprises.gouv.fr.
