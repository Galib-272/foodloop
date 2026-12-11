import type { Database } from './db';

/**
 * Versioned schema changes. The base schema (lib/db.ts SCHEMA) only creates missing tables, and the live
 * Turso database skips it once seeded, so every later change to tables or columns goes here instead.
 *
 * Rules: append only (never edit or reorder a shipped migration), give each a new id, and keep every
 * statement safe to run twice (IF NOT EXISTS ...), because two serverless instances can start together.
 * Adding a column: `ALTER TABLE t ADD COLUMN c ...` is fine — the id check below runs it only once.
 */
export const MIGRATIONS: { id: number; name: string; sql: string }[] = [
  {
    id: 1,
    name: 'rate_limits table (shared counters, works across serverless instances)',
    sql: `CREATE TABLE IF NOT EXISTS rate_limits (
            key TEXT PRIMARY KEY,
            count INTEGER NOT NULL,
            reset_at INTEGER NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits(reset_at);`,
  },
  {
    id: 2,
    name: 'indexes for cleaning up expired sessions and password reset tokens',
    sql: `CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
          CREATE INDEX IF NOT EXISTS idx_password_resets_expires ON password_resets(expires_at);`,
  },
  {
    id: 3,
    name: 'contact_messages table (public contact form, read by admins)',
    sql: `CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            topic TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'new',
            handled_by INTEGER REFERENCES users(id),
            handled_at TEXT,
            created_at TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status, created_at);`,
  },
];

export const LATEST_MIGRATION = MIGRATIONS[MIGRATIONS.length - 1]?.id ?? 0;

/** Applies pending migrations; returns the ids it applied. Costs one small query when nothing is pending. */
export function migrate(db: Database): number[] {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
             id INTEGER PRIMARY KEY,
             name TEXT NOT NULL,
             applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
           )`);
  const done = new Set(db.prepare('SELECT id FROM schema_migrations').all().map((r) => Number(r.id)));
  const applied: number[] = [];
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    db.exec('BEGIN');
    try {
      db.exec(m.sql);
      db.prepare('INSERT OR IGNORE INTO schema_migrations (id, name) VALUES (?, ?)').run(m.id, m.name);
      db.exec('COMMIT');
      applied.push(m.id);
    } catch (e) {
      db.exec('ROLLBACK');
      throw new Error(`Database migration ${m.id} (${m.name}) failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (applied.length) console.log(`[db] applied migrations ${applied.join(', ')}`);
  return applied;
}

/** The highest applied migration id, for /api/health. */
export function schemaVersion(db: Database): number {
  try {
    return Number(db.prepare('SELECT MAX(id) AS v FROM schema_migrations').get()?.v ?? 0);
  } catch {
    return 0;
  }
}
