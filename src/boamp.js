import { BOAMP_API, METIER } from './config.js';

const PAGE = 100; // maximum autorisé par l'API

async function getJSON(url, essais = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} : ${(await res.text()).slice(0, 200)}`);
      return await res.json();
    } catch (err) {
      if (i >= essais) throw err;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
}

function filtreMetier() {
  const mots = METIER.motsObjet.map((m) => `objet like "${m}"`).join(' OR ');
  return `(descripteur_libelle like "${METIER.descripteur}" OR ${mots})`;
}

// Récupère toutes les annonces qui correspondent à `where`, page par page.
export async function chercher({ where, select, orderBy = 'dateparution desc', max = 5000 }) {
  const resultats = [];
  for (let offset = 0; offset < max; offset += PAGE) {
    const url = new URL(BOAMP_API);
    url.searchParams.set('where', where);
    url.searchParams.set('select', select);
    url.searchParams.set('order_by', orderBy);
    url.searchParams.set('limit', String(PAGE));
    url.searchParams.set('offset', String(offset));
    const data = await getJSON(url);
    resultats.push(...data.results);
    if (data.results.length < PAGE || offset + PAGE >= data.total_count) break;
  }
  return resultats;
}

// Avis de marché (appels d'offres ouverts) du métier, publiés depuis `depuis` (AAAA-MM-JJ).
export function appelsOffres(depuis) {
  return chercher({
    where: `nature="APPEL_OFFRE" AND dateparution>=date'${depuis}' AND ${filtreMetier()}`,
    select:
      'idweb,objet,nomacheteur,code_departement,dateparution,datelimitereponse,descripteur_libelle,type_marche,url_avis',
  });
}

// Avis d'attribution du métier : qui a gagné quels marchés (pour trouver des clients).
export function attributions(depuis) {
  return chercher({
    where: `nature="ATTRIBUTION" AND dateparution>=date'${depuis}' AND descripteur_libelle like "${METIER.descripteur}" AND titulaire is not null`,
    select: 'idweb,objet,nomacheteur,code_departement,dateparution,titulaire,url_avis',
  });
}
