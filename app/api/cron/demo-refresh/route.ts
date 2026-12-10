import { NextResponse } from 'next/server';
import { handle, rateLimit } from '@/lib/api';
import { refreshDemoData } from '@/lib/demo';

export const dynamic = 'force-dynamic';

/**
 * Called once a day by Vercel Cron (vercel.json). Adds demo donations only when demo mode is on and the demo looks
 * empty, so calling it again changes nothing. When CRON_SECRET is set in Vercel, only Vercel's scheduler can call it.
 */
export const GET = handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: { code: 'unauthorized', message: 'Not allowed.' } }, { status: 401 });
  }
  rateLimit(req, 'cron-demo', 6, 60 * 60_000);
  const r = refreshDemoData(null, false);
  return { ok: r.ok, added: r.added, skipped: 'skipped' in r ? r.skipped : undefined, open_donations: ('after' in r && r.after ? r.after : r.before).open_donations };
});
