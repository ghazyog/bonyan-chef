CREATE TABLE ingredients_catalog (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE recipes_catalog (id TEXT PRIMARY KEY, data TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL);
CREATE TABLE catalog_meta (id INTEGER PRIMARY KEY, version INTEGER NOT NULL);
INSERT INTO catalog_meta VALUES (1, 1);
