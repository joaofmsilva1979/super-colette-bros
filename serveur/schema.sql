-- Classement commun de Super Colette Bros. : pseudo et score seulement, aucune donnée personnelle
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pseudo TEXT NOT NULL,
  score INTEGER NOT NULL,
  ville TEXT NOT NULL,
  duree_s INTEGER NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  -- empreinte salée de l'adresse IP : sert seulement à limiter les envois répétés
  empreinte TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS scores_par_score ON scores (score DESC);
CREATE INDEX IF NOT EXISTS scores_par_empreinte ON scores (empreinte, cree_le);
