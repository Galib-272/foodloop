import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { LATEST_MIGRATION, schemaVersion } from '@/lib/migrations';

export const dynamic = 'force-dynamic';

/**
 * Public health check for uptime monitors (.github/workflows/uptime.yml).
 * 200 when the database answers and is fully migrated, 503 otherwise. Reveals no data and no error details.
 */
export function GET() {
  const t0 = Date.now();
  let db: 'ok' | 'error' = 'ok';
  let schema = 0;
  try {
    const d = getDb();
    d.prepare('SELECT 1 AS ok').get();
    schema = schemaVersion(d);
  } catch (e) {
    db = 'error';
    console.error('[health] database check failed', e instanceof Error ? e.message : e);
  }
  const ok = db === 'ok' && schema >= LATEST_MIGRATION;
  return NextResponse.json(
    {
      ok,
      db,
      db_ms: Date.now() - t0,
      schema,
      schema_latest: LATEST_MIGRATION,
      database: process.env.TURSO_DATABASE_URL ? 'turso' : 'sqlite',
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
      time: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
