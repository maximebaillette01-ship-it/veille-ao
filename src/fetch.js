// Récupère les nouveaux appels d'offres du BOAMP et les enregistre en base.
import { appelsOffres } from './boamp.js';
import { db, derniereParution } from './db.js';
import { JOURS_INITIAUX, METIER } from './config.js';

const jour = (d) => d.toISOString().slice(0, 10);
const depuis =
  derniereParution() ?? jour(new Date(Date.now() - JOURS_INITIAUX * 864e5));

console.log(`Recherche des appels d'offres « ${METIER.nom} » publiés depuis le ${depuis}…`);
const annonces = await appelsOffres(depuis);

const inserer = db.prepare(`
  INSERT INTO annonces (idweb, objet, acheteur, departements, date_parution, date_limite, descripteurs, url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(idweb) DO UPDATE SET date_limite = excluded.date_limite, objet = excluded.objet
`);
const avant = db.prepare('SELECT count(*) AS n FROM annonces').get().n;
for (const a of annonces) {
  inserer.run(
    a.idweb,
    a.objet ?? '(sans objet)',
    a.nomacheteur ?? null,
    JSON.stringify(a.code_departement ?? []),
    a.dateparution,
    a.datelimitereponse ?? null,
    JSON.stringify(a.descripteur_libelle ?? []),
    a.url_avis ?? null,
  );
}
const apres = db.prepare('SELECT count(*) AS n FROM annonces').get().n;
console.log(`${annonces.length} annonces lues, ${apres - avant} nouvelles. Total en base : ${apres}.`);
