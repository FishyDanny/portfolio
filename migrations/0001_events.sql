-- Anonymous counts: one row per day, event and target. No visitor is identified or stored.
CREATE TABLE IF NOT EXISTS events (
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  target TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, name, target)
);

-- Rate limiting: a salted, one-way hash of the address, per minute, pruned after an hour.
CREATE TABLE IF NOT EXISTS hits (
  key TEXT NOT NULL,
  minute INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, minute)
);
