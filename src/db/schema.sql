-- Schéma local de Mizan. Exécuté à chaque ouverture : les CREATE sont idempotents.
-- Les dates sont écrites par l'application (ISO 8601), pas par CURRENT_TIMESTAMP,
-- pour garder un format unique entre produits, mouvements et exports.

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit_price REAL NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  alert_threshold INTEGER CHECK (alert_threshold IS NULL OR alert_threshold >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Historique des entrées et sorties. Pas de clé étrangère : on conserve
-- le mouvement même après la suppression du produit (nom copié dans product_name).
CREATE TABLE IF NOT EXISTS movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER,
  product_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('in', 'out')),
  quantity_delta INTEGER NOT NULL,
  quantity_after INTEGER NOT NULL CHECK (quantity_after >= 0),
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_movements_created_at ON movements (created_at);
