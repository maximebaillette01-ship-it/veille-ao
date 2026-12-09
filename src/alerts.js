// Prépare (et envoie si configuré) l'alerte e-mail de chaque abonné.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { db } from './db.js';
import { ABONNES_PATH, NOM_PRODUIT, OUTBOX_DIR } from './config.js';
import { annoncesOuvertes, dateFr, esc } from './util.js';

const fichier = existsSync(ABONNES_PATH) ? ABONNES_PATH : new URL('../data/abonnes.exemple.json', import.meta.url);
const abonnes = JSON.parse(readFileSync(fichier, 'utf8')).filter((a) => a.actif !== false);
if (fichier !== ABONNES_PATH) console.log('data/abonnes.json absent : utilisation des abonnés d\'exemple.');

const ouvertes = annoncesOuvertes(db);
const dejaEnvoye = db.prepare('SELECT 1 FROM envois WHERE email = ? AND idweb = ?');
const marquer = db.prepare('INSERT OR IGNORE INTO envois (email, idweb) VALUES (?, ?)');

function correspond(abonne, a) {
  const zone = !abonne.departements?.length || a.departements.some((d) => abonne.departements.includes(d));
  const objet = a.objet.toLowerCase();
  const exclu = (abonne.motsExclus ?? []).some((m) => objet.includes(m.toLowerCase()));
  return zone && !exclu;
}

function email(abonne, liste) {
  const lignes = liste
    .map(
      (a) => `
      <tr><td style="padding:14px 0;border-bottom:1px solid #e5e5e5">
        <div style="font-weight:600;font-size:16px">${esc(a.objet)}</div>
        <div style="color:#555;margin:4px 0">${esc(a.acheteur ?? 'Acheteur non précisé')} · Dép. ${esc(a.departements.join(', ') || '?')}</div>
        <div style="color:#555">Publié le ${dateFr(a.date_parution)} · <b>Réponse avant le ${dateFr(a.date_limite)}</b></div>
        ${a.url ? `<a href="${esc(a.url)}" style="color:#1a56db">Voir l'annonce officielle</a>` : ''}
      </td></tr>`,
    )
    .join('');
  const titre = `${liste.length} nouveau${liste.length > 1 ? 'x' : ''} marché${liste.length > 1 ? 's' : ''} de nettoyage pour vous`;
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title></head>
<body style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:20px;color:#222">
  <p style="color:#888;margin:0">${esc(NOM_PRODUIT)}</p>
  <h1 style="font-size:22px">${esc(titre)}</h1>
  <p>Bonjour ${esc(abonne.nom)}, voici les appels d'offres publiés récemment dans votre zone.</p>
  <table style="width:100%;border-collapse:collapse">${lignes}</table>
  <p style="color:#888;font-size:12px;margin-top:24px">Source : BOAMP (données publiques). Vérifiez toujours les conditions sur l'annonce officielle.
  Pour ne plus recevoir ces alertes, répondez simplement « stop ».</p>
</body></html>`;
  return { titre, html };
}

// Envoi réel seulement si une clé Resend est fournie ; sinon l'e-mail est écrit dans outbox/.
async function envoyer(abonne, { titre, html }) {
  const { RESEND_API_KEY, EXPEDITEUR } = process.env;
  if (!RESEND_API_KEY || !EXPEDITEUR) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EXPEDITEUR, to: abonne.email, subject: titre, html }),
  });
  if (!res.ok) throw new Error(`Envoi à ${abonne.email} refusé : ${res.status} ${await res.text()}`);
  return true;
}

const aujourdhui = new Date().toISOString().slice(0, 10);
for (const abonne of abonnes) {
  const nouvelles = ouvertes.filter((a) => correspond(abonne, a) && !dejaEnvoye.get(abonne.email, a.idweb));
  if (!nouvelles.length) {
    console.log(`${abonne.email} : rien de nouveau.`);
    continue;
  }
  const mail = email(abonne, nouvelles);
  const envoye = await envoyer(abonne, mail);
  const chemin = new URL(`${aujourdhui}_${abonne.email.replace(/[^a-z0-9]+/gi, '_')}.html`, OUTBOX_DIR);
  writeFileSync(chemin, mail.html);
  // Sur GitHub Actions (CI=true), une annonce n'est marquée « envoyée » que si l'e-mail est vraiment parti :
  // ainsi, le jour où la clé Resend est ajoutée, les abonnés reçoivent bien les annonces encore ouvertes.
  if (envoye || process.env.CI !== 'true') for (const a of nouvelles) marquer.run(abonne.email, a.idweb);
  console.log(`${abonne.email} : ${nouvelles.length} annonce(s) — ${envoye ? 'e-mail envoyé' : 'aperçu écrit dans outbox/'}.`);
}
