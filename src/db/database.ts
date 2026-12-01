import * as SQLite from "expo-sqlite";

const DB_NAME = "intercept.db";

// Each entry moves the schema up by one version. Never edit a shipped entry;
// append a new one instead.
// Note: "trigger" is a reserved SQL word, so the column is named trigger_kind.
const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    cigs_per_day REAL NOT NULL,
    pack_price REAL NOT NULL,
    cigs_per_pack INTEGER NOT NULL,
    currency TEXT NOT NULL,
    quit_at INTEGER NOT NULL,
    danger_windows TEXT NOT NULL,
    voice_note_uri TEXT,
    onboarded INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('resisted', 'slip')),
    at INTEGER NOT NULL,
    cigarettes INTEGER NOT NULL DEFAULT 0,
    trigger_kind TEXT,
    missing_countermeasure TEXT,
    source TEXT NOT NULL DEFAULT 'manual',
    note TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_events_at ON events (at);
  CREATE TABLE IF NOT EXISTS milestone_selfies (
    milestone_id TEXT PRIMARY KEY NOT NULL,
    uri TEXT NOT NULL,
    taken_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  `,
  `
    ALTER TABLE settings ADD COLUMN reminders_enabled INTEGER NOT NULL DEFAULT 0;
    `,
];

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync("PRAGMA journal_mode = WAL;");
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    const script = MIGRATIONS[version];
    const nextVersion = version + 1;
    await db.withTransactionAsync(async () => {
      await db.execAsync(script);
      await db.execAsync(`PRAGMA user_version = ${nextVersion}`);
    });
    version = nextVersion;
  }
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

// Opens the database once and shares the same connection everywhere.
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await migrate(db);
      return db;
    })().catch((error: unknown) => {
      dbPromise = null; // allow a retry on the next call
      throw error;
    });
  }
  return dbPromise;
}
