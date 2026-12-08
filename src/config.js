// Réglages du produit. Pour viser un autre métier plus tard, il suffit de changer METIER.
export const METIER = {
  nom: 'Nettoyage de locaux',
  // Descripteur officiel du BOAMP utilisé pour classer les annonces
  descripteur: 'Nettoyage de locaux',
  // Mots cherchés dans l'objet de l'annonce, en plus du descripteur
  motsObjet: ['nettoyage', 'entretien des locaux', 'propreté'],
};

export const BOAMP_API =
  'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';

// Nombre de jours récupérés au premier lancement
export const JOURS_INITIAUX = 14;

export const DB_PATH = new URL('../data/veille.db', import.meta.url);
export const ABONNES_PATH = new URL('../data/abonnes.json', import.meta.url);
export const OUTBOX_DIR = new URL('../outbox/', import.meta.url);
export const PUBLIC_DIR = new URL('../public/', import.meta.url);

export const NOM_PRODUIT = 'Veille AO Nettoyage';
