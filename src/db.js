import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from './config.js';

export const db = new DatabaseSync(DB_PATH.pathname);

db.exec(`
  CREATE TABLE IF NOT EXISTS annonces (
    idweb TEXT PRIMARY KEY,
    objet TEXT NOT NULL,
    acheteur TEXT,
    departements TEXT NOT NULL,      -- JSON : ["75","92"]
    date_parution TEXT NOT NULL,
    date_limite TEXT,
    descripteurs TEXT,               -- JSON
    url TEXT,
    ajoute_le TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS envois (
    email TEXT NOT NULL,
    idweb TEXT NOT NULL,
    envoye_le TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (email, idweb)
  );
`);

export function derniereParution() {
  return db.prepare('SELECT max(date_parution) AS d FROM annonces').get().d;
}
