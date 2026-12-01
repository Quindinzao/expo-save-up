import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('saveup.db', { enableChangeListener: true });

type Migration = (database: SQLite.SQLiteDatabase) => void;

const migrations: Migration[] = [
  (database) => {
    database.execSync(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        profession TEXT
      );

      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT,
        color TEXT,
        type TEXT NOT NULL DEFAULT 'outgoing',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category_id TEXT NOT NULL,
        date TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        amount REAL NOT NULL CHECK(amount >= 0),
        type TEXT NOT NULL DEFAULT 'outgoing',
        repeat TEXT,
        repeat_until TEXT,
        created_at TEXT NOT NULL,
        edited_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );

      CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
      CREATE INDEX IF NOT EXISTS idx_records_category ON records(category_id);

      INSERT OR IGNORE INTO users (id, name, profession)
      VALUES ('1', '', '');

      INSERT OR IGNORE INTO categories (id, name, icon, color, type, created_at)
      VALUES ('1', 'Geral', 'cash', '#FFB700', 'outgoing', datetime('now'));

      INSERT OR IGNORE INTO categories (id, name, icon, color, type, created_at)
      VALUES ('2', 'Salário', 'currency-usd', '#4CAF50', 'incoming', datetime('now'));
    `);
  },
  (database) => {
    database.execSync(`
      CREATE TABLE records_new (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category_id TEXT NOT NULL,
        date TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        amount INTEGER NOT NULL CHECK(amount >= 0),
        type TEXT NOT NULL DEFAULT 'outgoing',
        repeat TEXT,
        repeat_until TEXT,
        created_at TEXT NOT NULL,
        edited_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );

      INSERT INTO records_new (
        id, user_id, category_id, date, name, description, amount,
        type, repeat, repeat_until, created_at, edited_at
      )
      SELECT
        id, user_id, category_id, date, name, description, CAST(ROUND(amount * 100) AS INTEGER),
        type, repeat, repeat_until, created_at, NULLIF(edited_at, '')
      FROM records;

      DROP TABLE records;
      ALTER TABLE records_new RENAME TO records;

      CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
      CREATE INDEX IF NOT EXISTS idx_records_category ON records(category_id);

      CREATE TABLE IF NOT EXISTS record_exceptions (
        record_id TEXT NOT NULL,
        date TEXT NOT NULL,
        PRIMARY KEY (record_id, date),
        FOREIGN KEY (record_id) REFERENCES records(id) ON DELETE CASCADE
      );
    `);
  },
];

export function initDatabase() {
  db.execSync('PRAGMA foreign_keys = ON;');

  const row = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < migrations.length) {
    const migration = migrations[version];
    const nextVersion = version + 1;

    db.withTransactionSync(() => {
      migration(db);
      db.execSync(`PRAGMA user_version = ${nextVersion}`);
    });

    version = nextVersion;
  }
}
