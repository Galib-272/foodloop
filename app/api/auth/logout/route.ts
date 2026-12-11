import { destroySession } from '@/lib/auth';
import { handle } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const POST = handle(async () => {
  await destroySession();
  return { ok: true };
});
