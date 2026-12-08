// Génère public/index.html : la page de présentation + la liste des marchés ouverts.
import { writeFileSync } from 'node:fs';
import { db } from './db.js';
import { METIER, NOM_PRODUIT, PUBLIC_DIR } from './config.js';
import { annoncesOuvertes, esc } from './util.js';

const CONTACT = process.env.CONTACT_EMAIL ?? 'contact@exemple.fr';
const annonces = annoncesOuvertes(db).map((a) => ({
  o: a.objet, a: a.acheteur, d: a.departements, p: a.date_parution, l: a.date_limite, u: a.url,
}));
const json = JSON.stringify(annonces).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(NOM_PRODUIT)} — ne ratez plus un marché public</title>
<meta name="claude:search" content="Page de présentation d'un service d'alertes d'appels d'offres publics pour les entreprises de nettoyage, avec trois offres de prix et la liste filtrable des marchés ouverts tirés du BOAMP. On cherche par mot-clé ou par département et on ouvre l'annonce officielle. Style page produit claire, cartes blanches et accent orange.">
<style>
  :root{--ink:#1d1d1f;--muted:#6b6b70;--line:#e6e6e9;--accent:#e8643c;--bg:#fafaf8}
  *{box-sizing:border-box} body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);background:var(--bg)}
  .wrap{max-width:960px;margin:auto;padding:0 20px}
  header{padding:56px 0 32px} h1{font-size:clamp(28px,5vw,44px);line-height:1.15;margin:0 0 12px}
  .lead{font-size:18px;color:var(--muted);max-width:640px}
  .btn{display:inline-block;background:var(--accent);color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;margin-top:16px}
  .prix{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:32px 0}
  .carte{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px}
  .carte b{font-size:24px;display:block} .carte.mise{border:2px solid var(--accent)}
  h2{margin:48px 0 8px} .outils{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}
  input,select{font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#fff}
  input{flex:1;min-width:220px}
  .ao{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:12px}
  .ao h3{margin:0 0 6px;font-size:17px} .meta{color:var(--muted);font-size:14px}
  .ao a{color:#1a56db} footer{color:var(--muted);font-size:13px;padding:40px 0}
</style></head><body>
<div class="wrap">
<header>
  <p class="meta">${esc(NOM_PRODUIT)}</p>
  <h1>Les marchés publics de nettoyage de votre région, chaque matin dans votre boîte mail.</h1>
  <p class="lead">Chaque jour, des mairies, hôpitaux et écoles cherchent une entreprise de ${esc(METIER.nom.toLowerCase())}.
  On surveille le BOAMP pour vous et on vous envoie uniquement les annonces de vos départements.</p>
  <a class="btn" href="mailto:${esc(CONTACT)}?subject=Essai%20gratuit%20${encodeURIComponent(NOM_PRODUIT)}">Essai gratuit d'un mois</a>
  <p class="meta">Ou écrivez à ${esc(CONTACT)}</p>
</header>
<div class="prix">
  <div class="carte"><span>Gratuit</span><b>0 €</b>1 récapitulatif par semaine</div>
  <div class="carte mise"><span>Solo</span><b>9 €/mois</b>Alerte chaque matin, vos départements</div>
  <div class="carte"><span>Pro</span><b>19 €/mois</b>Plusieurs zones et métiers, résumés</div>
</div>
<h2>Marchés ouverts en ce moment (<span id="n"></span>)</h2>
<div class="outils">
  <input id="q" placeholder="Rechercher : vitrerie, école, hôpital…">
  <select id="dep"><option value="">Tous les départements</option></select>
</div>
<div id="liste"></div>
<footer>Source : BOAMP, données publiques de la DILA. Mise à jour le ${new Date().toLocaleDateString('fr-FR')}.
Vérifiez toujours les conditions sur l'annonce officielle.</footer>
</div>
<script>
const AO = ${json};
const fr = (s) => s ? new Date(s).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}) : 'non précisée';
const deps = [...new Set(AO.flatMap(a => a.d))].sort();
const sel = document.getElementById('dep');
for (const d of deps) { const o = document.createElement('option'); o.value = d; o.textContent = 'Département ' + d; sel.append(o); }
function el(tag, cls, txt){ const e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; }
function afficher(){
  const q = document.getElementById('q').value.toLowerCase().trim(), d = sel.value;
  const res = AO.filter(a => (!d || a.d.includes(d)) && (!q || (a.o + ' ' + (a.a||'')).toLowerCase().includes(q)));
  document.getElementById('n').textContent = res.length;
  const liste = document.getElementById('liste'); liste.replaceChildren();
  for (const a of res) {
    const c = el('div','ao'); c.append(el('h3', null, a.o));
    c.append(el('div','meta', (a.a || 'Acheteur non précisé') + ' · Dép. ' + (a.d.join(', ') || '?')));
    c.append(el('div','meta', 'Publié le ' + fr(a.p) + ' · Réponse avant le ' + fr(a.l)));
    if (a.u) { const l = el('a', null, "Voir l'annonce officielle"); l.href = a.u; l.target = '_blank'; l.rel = 'noopener'; c.append(l); }
    liste.append(c);
  }
}
document.getElementById('q').addEventListener('input', afficher); sel.addEventListener('change', afficher); afficher();
</script></body></html>`;

writeFileSync(new URL('index.html', PUBLIC_DIR), html);
console.log(`public/index.html généré avec ${annonces.length} marchés ouverts.`);
