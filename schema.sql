CREATE TABLE IF NOT EXISTS sightings(owner TEXT, appearance TEXT, seen INTEGER, PRIMARY KEY(owner,appearance));
CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, message TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS visits(id TEXT PRIMARY KEY,owner TEXT,opened INTEGER,updated INTEGER,active_ms INTEGER,closed INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS visits_recent ON visits(owner,updated);
