export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const dateFr = (iso) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'non précisée';

// Annonces encore ouvertes (date limite non passée ou inconnue), les plus récentes d'abord.
export function annoncesOuvertes(db) {
  return db
    .prepare(
      `SELECT * FROM annonces
       WHERE date_limite IS NULL OR date_limite >= datetime('now')
       ORDER BY date_parution DESC, idweb DESC`,
    )
    .all()
    .map((a) => ({ ...a, departements: JSON.parse(a.departements), descripteurs: JSON.parse(a.descripteurs ?? '[]') }));
}
