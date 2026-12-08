// Liste les entreprises qui ont gagné des marchés de nettoyage : ce sont les premiers clients à contacter.
import { writeFileSync } from 'node:fs';
import { attributions } from './boamp.js';

const MOIS = 6;
// Grands groupes : ce ne sont pas des clients pour une petite offre à 9 €/mois.
const GRANDS_GROUPES = ['ONET', 'ENGIE', 'ELIOR', 'SAMSIC', 'ISS ', 'DERICHEBOURG', 'ATALIAN', 'LA POSTE', 'SODEXO',
  'VEOLIA', 'QUALICONSULT', 'ERNST', 'BUREAU VERITAS', 'SOCOTEC', 'APAVE', 'DALKIA', 'EIFFAGE', 'VINCI', 'BOUYGUES', 'SPIE'];
const estGrandGroupe = (nom) => GRANDS_GROUPES.some((g) => nom.startsWith(g) || nom.includes(' ' + g.trim() + ' '));
const depuis = new Date(Date.now() - MOIS * 30 * 864e5).toISOString().slice(0, 10);
console.log(`Avis d'attribution « nettoyage » depuis le ${depuis}…`);
const avis = await attributions(depuis);

const parEntreprise = new Map();
for (const a of avis) {
  for (const nom of new Set((a.titulaire ?? []).map((t) => t.trim().toUpperCase()).filter(Boolean))) {
    const e = parEntreprise.get(nom) ?? { nom, marches: 0, departements: new Set(), dernier: '', acheteurs: new Set() };
    e.marches++;
    (a.code_departement ?? []).forEach((d) => e.departements.add(d));
    if (a.dateparution > e.dernier) e.dernier = a.dateparution;
    if (a.nomacheteur) e.acheteurs.add(a.nomacheteur);
    parEntreprise.set(nom, e);
  }
}

// Les plus intéressantes : les petites entreprises (1 à 5 marchés gagnés), actives sur peu de départements.
const estCible = (e) => e.marches <= 5 && e.departements.size <= 3 && !estGrandGroupe(e.nom);
const liste = [...parEntreprise.values()].sort(
  (a, b) => a.departements.size - b.departements.size || b.marches - a.marches || b.dernier.localeCompare(a.dernier),
);
const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csv = [
  'entreprise;marches_gagnes;departements;dernier_marche;exemples_acheteurs;taille_probable',
  ...liste.map((e) =>
    [
      e.nom, e.marches, [...e.departements].join(' '), e.dernier,
      [...e.acheteurs].slice(0, 3).join(' | '),
      estCible(e) ? 'petite (cible)' : 'grande',
    ].map(cell).join(';'),
  ),
].join('\n');
writeFileSync(new URL('../data/prospects.csv', import.meta.url), '﻿' + csv);
const cibles = liste.filter(estCible).length;
console.log(`${avis.length} avis lus, ${liste.length} entreprises, dont ${cibles} petites (cibles). → data/prospects.csv`);
